import { useCallback, useEffect, useRef, useState } from "react";
import {
  analyzeCanvasLocally,
  frameSample,
  isFrameDarkOrBlocked,
  loadLocalVisionModels,
  sameFrame,
  type LocalCameraAnalysisResult,
} from "@/lib/localCameraAnalyzer";
import {
  SCAN_MS,
  addToPace,
  endWatch,
  newWatch,
  nextScanInterval,
  stepWatch,
  type ScanPace,
  type WatchEvent,
  type WatchKind,
  type WatchScan,
} from "@/lib/cameraWatch";
import type { CameraCheckRecord, CameraSummary, IntegrityEventType } from "@/lib/aptitudeIntegrity";
import type { IntegrityText } from "@/lib/integrityText";

export type CameraStatus = "off" | "requesting" | "active" | "denied" | "unavailable" | "stopped";

export interface CameraMonitorState {
  enabled: boolean;
  status: CameraStatus;
  modelsLoading: boolean;
  stream: MediaStream | null;
  checksCompleted: number;
  checksFailed: number;
  flaggedChecks: number;
  lastFinding: string | null;
  lastError: string | null;
  retryCamera: () => void;
}

interface CurrentQuestionRef {
  index: number;
  label: string;
}

const MAX_CAPTURE_WIDTH = 480;
const MAX_THUMBNAIL_WIDTH = 360;
const THUMBNAIL_JPEG_QUALITY = 0.68;
const MAX_FLAGGED_THUMBNAILS = 12;
/** Failed checks kept in the report: with a check every 2 s they could fill it. */
const MAX_ERROR_RECORDS = 3;
/** After failed checks, wait longer each time, up to this long (a model that won't load). */
const MAX_ERROR_DELAY_MS = 30_000;
/** The check count on screen is brought up to date every this many checks. */
const COUNT_EVERY = 5;

/** The event each finding is reported as. */
const EVENT_OF: Record<WatchKind, IntegrityEventType> = {
  phone: "camera_phone_detected",
  people: "camera_multiple_people",
  covered: "camera_blocked",
  frozen: "camera_blocked",
  nobody: "camera_no_person",
  sideways: "camera_looking_away",
  down: "camera_looking_away",
};

const CONFIDENCE_OF: Record<WatchKind, "low" | "medium" | "high"> = {
  phone: "medium",
  people: "medium",
  covered: "high",
  frozen: "medium",
  nobody: "medium",
  sideways: "low",
  down: "low",
};

/** What one check found, in the watch's terms. */
function toWatchScan(r: LocalCameraAnalysisResult): Pick<WatchScan, "seen" | "maybe"> {
  const seen: WatchScan["seen"] = {};
  if (r.phoneOrCameraDetected) seen.phone = r.phoneScore ?? true;
  if (r.multiplePeopleDetected) seen.people = r.personCount;
  if (r.cameraBlockedOrDark) seen.covered = true;
  if (r.candidateAbsent) seen.nobody = true;
  if (r.lookingDirection === "sideways") seen.sideways = true;
  if (r.lookingDirection === "down") seen.down = true;
  // Someone there but no face found: the head may be bent too far down to see.
  return { seen, maybe: { down: r.faceCount === 0 && r.personCount > 0 } };
}

/** What an episode is called when it starts (value: phone score or number of people). */
function findingText(t: IntegrityText, e: Extract<WatchEvent, { kind: "start" }>): string {
  switch (e.what) {
    case "phone":
      return t.phoneSeen(Math.round((e.value ?? 1) * 100));
    case "people":
      return t.peopleSeen(e.value ?? 2);
    case "covered":
      return t.lensCovered;
    case "frozen":
      return t.noPicture;
    case "nobody":
      return t.nobodySeen;
    case "sideways":
      return t.headSideways;
    case "down":
      return t.lookedDown(Math.round(e.durationMs / 1000));
  }
}

function tagText(t: IntegrityText, what: WatchKind, value?: number): string {
  switch (what) {
    case "phone":
      return t.tagPhone;
    case "people":
      return t.tagPeople(value ?? 2);
    case "covered":
      return t.tagCovered;
    case "frozen":
      return t.tagNoPicture;
    case "nobody":
      return t.tagNobody;
    case "sideways":
      return t.tagLookingAway;
    case "down":
      return t.tagLookingDown;
  }
}

function makeThumbnailDataUrl(source: HTMLCanvasElement): string | undefined {
  try {
    const scale = Math.min(1, MAX_THUMBNAIL_WIDTH / Math.max(1, source.width));
    const w = Math.max(120, Math.round(source.width * scale));
    const h = Math.max(90, Math.round(source.height * scale));
    const thumb = document.createElement("canvas");
    thumb.width = w;
    thumb.height = h;
    const ctx = thumb.getContext("2d");
    if (!ctx) return undefined;
    ctx.drawImage(source, 0, 0, w, h);
    return thumb.toDataURL("image/jpeg", THUMBNAIL_JPEG_QUALITY);
  } catch {
    return undefined;
  }
}

type CheckOutcome = { kind: "done"; tookMs: number } | { kind: "skipped" } | { kind: "error" };

/**
 * Manages webcam access and 100% local, in-browser MediaPipe Vision analysis. A
 * frame is checked about every 2 s; on a slow or busy computer the checks slow
 * down (to every 6 s at most), and the report says so. What the checks find is
 * reported as episodes: one entry, one snapshot and one notice each, with how long
 * it lasted (src/lib/cameraWatch.ts has the rules).
 * Zero frames ever leave the browser — only short text observations are kept for the report.
 */
export function useCameraProctor({
  enabled,
  startedAtRef,
  currentQuestionRef,
  onFlagEvent,
  text,
}: {
  /** What the findings and messages say; they are kept in the report as written. */
  text: IntegrityText;
  enabled: boolean;
  startedAtRef: React.MutableRefObject<number>;
  currentQuestionRef: React.MutableRefObject<CurrentQuestionRef>;
  onFlagEvent: (type: IntegrityEventType, opts?: { detail?: string; notice?: string }) => void;
}): {
  state: CameraMonitorState;
  stopAndCollect: () => { checks: CameraCheckRecord[]; summary: CameraSummary };
} {
  const [status, setStatus] = useState<CameraStatus>(enabled ? "requesting" : "off");
  const [modelsLoading, setModelsLoading] = useState(false);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [checksCompleted, setChecksCompleted] = useState(0);
  const [checksFailed, setChecksFailed] = useState(0);
  const [flaggedChecks, setFlaggedChecks] = useState(0);
  const [lastFinding, setLastFinding] = useState<string | null>(null);
  const [lastError, setLastError] = useState<string | null>(null);
  const [attemptKey, setAttemptKey] = useState(0);

  const streamRef = useRef<MediaStream | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const timerRef = useRef<number | undefined>(undefined);
  const inFlightRef = useRef(false);
  const stoppedRef = useRef(false);
  const permissionGrantedRef = useRef(false);
  const checksRef = useRef<CameraCheckRecord[]>([]);
  const completedCountRef = useRef(0);
  const failedCountRef = useRef(0);
  const flaggedCountRef = useRef(0);
  // Read when a check runs, so a new text object doesn't restart the camera.
  const textRef = useRef(text);
  textRef.current = text;
  // The watch: its state, the report entry of each episode in progress, the
  // interval in use, how long a check takes (averaged), and how much it slowed.
  const watchRef = useRef(newWatch());
  const episodeRecordRef = useRef<Partial<Record<WatchKind, string>>>({});
  const intervalRef = useRef(SCAN_MS);
  const costRef = useRef<number | null>(null);
  const paceRef = useRef<ScanPace>({ longestMs: 0, slowedMs: 0 });
  // The last frame's sample, to notice when the camera sends no new picture.
  const lastSampleRef = useRef<Uint8Array | null>(null);
  // How long, in all, nobody was in front of the camera and it was covered or without picture.
  const totalsRef = useRef({ nobodyMs: 0, coveredMs: 0 });

  const stopTracks = useCallback(() => {
    window.clearTimeout(timerRef.current);
    timerRef.current = undefined;
    const s = streamRef.current;
    if (s) {
      for (const track of s.getTracks()) {
        track.onended = null;
        track.stop();
      }
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
      videoRef.current = null;
    }
    setStream(null);
  }, []);

  /** Puts an episode in the report: flagged when it starts, its length added when it ends. */
  const recordWatchEvent = useCallback(
    (e: WatchEvent, frame: HTMLCanvasElement | null) => {
      const t = textRef.current;
      if (e.kind === "start") {
        const reason = findingText(t, e);
        onFlagEvent(EVENT_OF[e.what], { detail: reason, notice: t.cameraNotice(reason) });
        const cur = currentQuestionRef.current;
        const record: CameraCheckRecord = {
          id: `cam-${e.what}-${e.atMs}`,
          atMs: e.atMs,
          questionIndex: cur.index,
          questionLabel: cur.label,
          status: "flagged",
          ...(e.what === "people" && e.value !== undefined ? { personCount: e.value } : {}),
          flags: [tagText(t, e.what, e.value)],
          reason,
          confidence: CONFIDENCE_OF[e.what],
          thumbnailDataUrl:
            frame && flaggedCountRef.current < MAX_FLAGGED_THUMBNAILS
              ? makeThumbnailDataUrl(frame)
              : undefined,
        };
        checksRef.current = [...checksRef.current, record];
        episodeRecordRef.current[e.what] = record.id;
        flaggedCountRef.current += 1;
        setFlaggedChecks(flaggedCountRef.current);
        setChecksCompleted(completedCountRef.current);
        setLastFinding(reason);
        return;
      }
      // An episode ended: its entry now says how long it lasted.
      if (e.what === "nobody") totalsRef.current.nobodyMs += e.durationMs;
      if (e.what === "covered" || e.what === "frozen") totalsRef.current.coveredMs += e.durationMs;
      const id = episodeRecordRef.current[e.what];
      delete episodeRecordRef.current[e.what];
      const seconds = Math.max(1, Math.round(e.durationMs / 1000));
      checksRef.current = checksRef.current.map((c) => {
        if (c.id !== id) return c;
        const reason =
          e.what === "phone"
            ? t.phoneInView(seconds)
            : e.what === "down"
              ? t.lookedDown(seconds)
              : t.lasted(c.reason, seconds);
        return { ...c, reason };
      });
      if (Object.keys(episodeRecordRef.current).length === 0) setLastFinding(null);
    },
    [currentQuestionRef, onFlagEvent],
  );

  /** Takes a frame and checks it. */
  const checkFrame = useCallback(async (): Promise<CheckOutcome> => {
    if (stoppedRef.current || inFlightRef.current) return { kind: "skipped" };
    if (typeof document !== "undefined" && document.hidden) return { kind: "skipped" };
    const video = videoRef.current;
    if (!video || video.readyState < 2 || video.videoWidth === 0 || video.videoHeight === 0) {
      return { kind: "skipped" };
    }
    inFlightRef.current = true;
    const atMs = Math.max(0, Date.now() - startedAtRef.current);
    try {
      const scale = Math.min(1, MAX_CAPTURE_WIDTH / video.videoWidth);
      const width = Math.max(160, Math.round(video.videoWidth * scale));
      const height = Math.max(120, Math.round(video.videoHeight * scale));
      const canvas = canvasRef.current ?? document.createElement("canvas");
      canvasRef.current = canvas;
      if (canvas.width !== width) canvas.width = width;
      if (canvas.height !== height) canvas.height = height;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (!ctx) return { kind: "skipped" };

      const began = performance.now();
      ctx.drawImage(video, 0, 0, width, height);
      // A camera turned off by its shutter or key, or one that froze, sends no new
      // picture: the frame is the very last one again (a live camera's noise
      // changes it every time) or the track says it has gone silent. Checking the
      // old picture again would only repeat its findings.
      const pixels = ctx.getImageData(0, 0, width, height).data;
      const sample = frameSample(pixels);
      const silent = streamRef.current?.getVideoTracks()[0]?.muted === true;
      const noPicture =
        silent || (sameFrame(lastSampleRef.current, sample) && !isFrameDarkOrBlocked(pixels));
      lastSampleRef.current = sample;
      const found: Pick<WatchScan, "seen" | "maybe"> = noPicture
        ? { seen: { frozen: true } }
        : toWatchScan(await analyzeCanvasLocally(canvas, textRef.current));
      const tookMs = performance.now() - began;
      if (stoppedRef.current) return { kind: "skipped" };

      completedCountRef.current += 1;
      if (completedCountRef.current % COUNT_EVERY === 1) {
        setChecksCompleted(completedCountRef.current);
      }
      const step = stepWatch(watchRef.current, {
        atMs,
        intervalMs: intervalRef.current,
        ...found,
      });
      watchRef.current = step.state;
      for (const e of step.events) recordWatchEvent(e, canvas);
      setLastError(null);
      return { kind: "done", tookMs };
    } catch (err) {
      if (stoppedRef.current) return { kind: "skipped" };
      // The library's own error text is English and technical; the visitor gets ours.
      console.warn("Local camera check failed", err);
      const message = textRef.current.cameraCheckFailed;
      failedCountRef.current += 1;
      setChecksFailed(failedCountRef.current);
      setLastError(message);
      if (failedCountRef.current <= MAX_ERROR_RECORDS) {
        const cur = currentQuestionRef.current;
        checksRef.current = [
          ...checksRef.current,
          {
            id: `cam-err-${Date.now()}-${checksRef.current.length}`,
            atMs,
            questionIndex: cur.index,
            questionLabel: cur.label,
            status: "error",
            flags: [],
            reason: message,
          },
        ];
      }
      return { kind: "error" };
    } finally {
      inFlightRef.current = false;
    }
  }, [startedAtRef, currentQuestionRef, recordWatchEvent]);

  useEffect(() => {
    if (!enabled) {
      stopTracks();
      setStatus("off");
      setModelsLoading(false);
      return;
    }

    stoppedRef.current = false;
    let cancelled = false;
    watchRef.current = newWatch();
    episodeRecordRef.current = {};
    intervalRef.current = SCAN_MS;
    costRef.current = null;
    lastSampleRef.current = null;

    // The checks, one after another. Each measures how long it took and how late
    // its timer fired, and sets the interval before the next one; the intervals
    // used go into the pace, for the report.
    let warmedUp = false;
    let errorStreak = 0;
    const loop = (delay: number) => {
      if (cancelled || stoppedRef.current) return;
      const dueAt = performance.now() + delay;
      timerRef.current = window.setTimeout(() => {
        const lateMs = Math.max(0, performance.now() - dueAt);
        void checkFrame().then((outcome) => {
          if (cancelled || stoppedRef.current) return;
          if (outcome.kind === "error") {
            errorStreak += 1;
            loop(Math.min(MAX_ERROR_DELAY_MS, SCAN_MS * 2 ** errorStreak));
            return;
          }
          const afterError = errorStreak > 0;
          errorStreak = 0;
          if (outcome.kind === "done") {
            if (!warmedUp) {
              // The first check warms the detector up and is slow: it doesn't count.
              warmedUp = true;
            } else {
              if (!afterError) paceRef.current = addToPace(paceRef.current, delay + lateMs);
              const avg = costRef.current;
              costRef.current = avg === null ? outcome.tookMs : avg * 0.7 + outcome.tookMs * 0.3;
              intervalRef.current = nextScanInterval({
                current: intervalRef.current,
                avgScanMs: costRef.current,
                lateMs,
              });
            }
          }
          loop(intervalRef.current);
        });
      }, delay);
    };

    const startCamera = async () => {
      if (
        typeof navigator === "undefined" ||
        !navigator.mediaDevices ||
        typeof navigator.mediaDevices.getUserMedia !== "function"
      ) {
        setStatus("unavailable");
        setLastError(textRef.current.noWebcamApi);
        return;
      }

      setStatus("requesting");
      setLastError(null);

      try {
        const mediaStream = await navigator.mediaDevices.getUserMedia({
          video: {
            width: { ideal: 640 },
            height: { ideal: 480 },
            facingMode: "user",
          },
          audio: false,
        });

        if (cancelled || stoppedRef.current) {
          for (const t of mediaStream.getTracks()) t.stop();
          return;
        }

        permissionGrantedRef.current = true;
        streamRef.current = mediaStream;
        setStream(mediaStream);

        const video = document.createElement("video");
        video.srcObject = mediaStream;
        video.muted = true;
        video.playsInline = true;
        videoRef.current = video;
        await video.play().catch(() => {
          /* ignore autoplay quirks; readyState still updates */
        });

        const [track] = mediaStream.getVideoTracks();
        if (track) {
          track.onended = () => {
            if (stoppedRef.current || cancelled) return;
            setStatus("stopped");
            setStream(null);
            onFlagEvent("camera_stream_stopped", {
              detail: textRef.current.cameraEnded,
              notice: textRef.current.cameraEndedNotice,
            });
          };
        }

        setStatus("active");
        setModelsLoading(true);
        void loadLocalVisionModels()
          .catch((err) => {
            if (cancelled || stoppedRef.current) return;
            console.warn("Local vision models did not load", err);
            setLastError(textRef.current.modelsFailed);
          })
          .finally(() => {
            if (!cancelled && !stoppedRef.current) {
              setModelsLoading(false);
              window.clearTimeout(timerRef.current);
              loop(SCAN_MS);
            }
          });
      } catch (err) {
        if (cancelled || stoppedRef.current) return;
        const name = err instanceof DOMException ? err.name : "";
        if (name === "NotAllowedError" || name === "PermissionDeniedError") {
          setStatus("denied");
          setLastError(textRef.current.cameraDeniedRetry);
        } else {
          setStatus("unavailable");
          setLastError(textRef.current.noWebcam);
        }
      }
    };

    void startCamera();

    return () => {
      cancelled = true;
      stoppedRef.current = true;
      stopTracks();
    };
  }, [enabled, attemptKey, checkFrame, onFlagEvent, stopTracks]);

  const retryCamera = useCallback(() => {
    stopTracks();
    setAttemptKey((k) => k + 1);
  }, [stopTracks]);

  const stopAndCollect = useCallback(() => {
    stoppedRef.current = true;
    stopTracks();
    // Episodes still in progress end with the test.
    for (const e of endWatch(watchRef.current)) recordWatchEvent(e, null);
    watchRef.current = newWatch();
    const pace = paceRef.current;
    const summary: CameraSummary = {
      enabled,
      permissionGranted: permissionGrantedRef.current,
      checksCompleted: completedCountRef.current,
      checksFailed: failedCountRef.current,
      flaggedChecks: flaggedCountRef.current,
      longestIntervalMs: pace.longestMs,
      slowedMs: pace.slowedMs,
      nobodyMs: totalsRef.current.nobodyMs,
      coveredMs: totalsRef.current.coveredMs,
    };
    return { checks: [...checksRef.current], summary };
  }, [enabled, stopTracks, recordWatchEvent]);

  return {
    state: {
      enabled,
      status,
      modelsLoading,
      stream,
      checksCompleted,
      checksFailed,
      flaggedChecks,
      lastFinding,
      lastError,
      retryCamera,
    },
    stopAndCollect,
  };
}
