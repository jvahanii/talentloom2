import { useCallback, useEffect, useRef, useState } from "react";
import {
  analyzeCanvasLocally,
  loadLocalVisionModels,
  scanCanvasForPhoneUse,
} from "@/lib/localCameraAnalyzer";
import {
  PHONE_SCAN_MS,
  endPhoneWatch,
  newPhoneWatch,
  nextScanInterval,
  stepPhoneWatch,
  type PhoneWatchEvent,
} from "@/lib/phoneWatch";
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
  checking: boolean;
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
const FIRST_CHECK_DELAY_MS = 5_000;
/** The phone watch scans a smaller frame: it runs every couple of seconds. */
const PHONE_SCAN_WIDTH = 320;
/** A phone or looking-down finding within this long of the last one is the same moment. */
const SAME_MOMENT_MS = 15_000;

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

/**
 * Manages webcam access and 100% local, in-browser MediaPipe Vision analysis: a full
 * check about every 30 s (±5 s), and between them a quick scan every 2 s that watches
 * for phone use (a phone in view, or the head bent down for a while). The quick scan
 * slows down, to every 6 s at most, when the computer is slow or busy.
 * Zero frames ever leave the browser — only short text observations are kept for the report.
 */
export function useCameraProctor({
  enabled,
  intervalSec,
  startedAtRef,
  currentQuestionRef,
  onFlagEvent,
  text,
}: {
  /** What the findings and messages say; they are kept in the report as written. */
  text: IntegrityText;
  enabled: boolean;
  intervalSec: number;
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
  const [checking, setChecking] = useState(false);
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
  const failedCountRef = useRef(0);
  const flaggedCountRef = useRef(0);
  // Read when a check runs, so a new text object doesn't restart the camera.
  const textRef = useRef(text);
  textRef.current = text;
  // The phone watch: its scan timer and canvas, its state, the report entry of
  // each episode in progress, and when each kind of finding was last flagged.
  const scanTimerRef = useRef<number | undefined>(undefined);
  const scanCanvasRef = useRef<HTMLCanvasElement | null>(null);
  // The interval in use, and how long a scan takes (averaged; null before the first).
  const scanIntervalRef = useRef(PHONE_SCAN_MS);
  const scanCostRef = useRef<number | null>(null);
  const watchRef = useRef(newPhoneWatch());
  const episodeCheckRef = useRef<{ phone: string | null; down: string | null }>({
    phone: null,
    down: null,
  });
  const lastFlagAtRef = useRef<Partial<Record<IntegrityEventType, number>>>({});

  /**
   * Flags a phone or looking-down finding once per moment: the quick scan and the
   * full check often see the same thing, and an episode is flagged when it starts.
   */
  const flagOnce = useCallback(
    (type: IntegrityEventType, atMs: number, opts: { detail: string; notice: string }) => {
      const last = lastFlagAtRef.current[type];
      lastFlagAtRef.current[type] = atMs;
      if (last !== undefined && atMs - last < SAME_MOMENT_MS) return;
      onFlagEvent(type, opts);
    },
    [onFlagEvent],
  );

  const stopTracks = useCallback(() => {
    window.clearTimeout(timerRef.current);
    timerRef.current = undefined;
    window.clearTimeout(scanTimerRef.current);
    scanTimerRef.current = undefined;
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

  const captureAndAnalyze = useCallback(async () => {
    if (stoppedRef.current || inFlightRef.current) return;
    if (typeof document !== "undefined" && document.hidden) return;
    const video = videoRef.current;
    if (!video || video.readyState < 2 || video.videoWidth === 0 || video.videoHeight === 0) {
      return;
    }

    inFlightRef.current = true;
    setChecking(true);

    const atMs = Math.max(0, Date.now() - startedAtRef.current);
    const cur = currentQuestionRef.current;

    try {
      const scale = Math.min(1, MAX_CAPTURE_WIDTH / video.videoWidth);
      const width = Math.max(160, Math.round(video.videoWidth * scale));
      const height = Math.max(120, Math.round(video.videoHeight * scale));
      const canvas = canvasRef.current ?? document.createElement("canvas");
      canvasRef.current = canvas;
      if (canvas.width !== width) canvas.width = width;
      if (canvas.height !== height) canvas.height = height;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (!ctx) return;
      ctx.drawImage(video, 0, 0, width, height);

      const t = textRef.current;
      const result = await analyzeCanvasLocally(canvas, t);

      if (stoppedRef.current) return;

      const labels: string[] = [];
      if (result.phoneOrCameraDetected) {
        labels.push(t.tagPhone);
        if (watchRef.current.phoneSince === null) {
          flagOnce("camera_phone_detected", atMs, {
            detail: result.reason,
            notice: t.cameraNotice(result.reason),
          });
        }
      }
      if (result.multiplePeopleDetected) {
        labels.push(t.tagPeople(result.personCount));
        onFlagEvent("camera_multiple_people", {
          detail: result.reason,
          notice: t.cameraNotice(result.reason),
        });
      }
      if (result.cameraBlockedOrDark) {
        labels.push(t.tagCovered);
        onFlagEvent("camera_blocked", {
          detail: result.reason,
          notice: t.cameraNotice(result.reason),
        });
      }
      if (result.candidateAbsent) {
        labels.push(t.tagNobody);
        onFlagEvent("camera_no_person", {
          detail: result.reason,
          notice: t.cameraNotice(result.reason),
        });
      }
      if (result.lookingAwayDetected) {
        labels.push(t.tagLookingAway);
        if (watchRef.current.downSince === null) {
          flagOnce("camera_looking_away", atMs, {
            detail: result.reason,
            notice: t.cameraNotice(result.reason),
          });
        }
      }

      const flagged = labels.length > 0;
      const thumbnailDataUrl =
        flagged && flaggedCountRef.current < MAX_FLAGGED_THUMBNAILS
          ? makeThumbnailDataUrl(canvas)
          : undefined;
      const record: CameraCheckRecord = {
        id: `cam-${Date.now()}-${checksRef.current.length}`,
        atMs,
        questionIndex: cur.index,
        questionLabel: cur.label,
        status: flagged ? "flagged" : "ok",
        personCount: result.personCount,
        flags: labels,
        reason: result.reason,
        confidence: result.confidence,
        thumbnailDataUrl,
      };
      checksRef.current = [...checksRef.current, record];
      setChecksCompleted(checksRef.current.filter((c) => c.status !== "error").length);
      if (flagged) {
        flaggedCountRef.current += 1;
        setFlaggedChecks(flaggedCountRef.current);
        setLastFinding(result.reason);
      } else {
        setLastFinding(null);
      }
      setLastError(null);
    } catch (err) {
      if (stoppedRef.current) return;
      // The library's own error text is English and technical; the visitor gets ours.
      console.warn("Local camera check failed", err);
      const message = textRef.current.cameraCheckFailed;
      failedCountRef.current += 1;
      setChecksFailed(failedCountRef.current);
      setLastError(message);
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
    } finally {
      inFlightRef.current = false;
      setChecking(false);
    }
  }, [startedAtRef, currentQuestionRef, onFlagEvent, flagOnce]);

  /** Puts an episode of the phone watch in the report: flagged when it starts, its length when it ends. */
  const recordWatchEvent = useCallback(
    (e: PhoneWatchEvent, frame: HTMLCanvasElement | null) => {
      const t = textRef.current;
      if (e.kind === "phone-start" || e.kind === "down-start") {
        const phone = e.kind === "phone-start";
        const reason = phone
          ? t.phoneSeen(Math.round(e.score * 100))
          : t.lookedDown(Math.round(e.durationMs / 1000));
        flagOnce(phone ? "camera_phone_detected" : "camera_looking_away", e.atMs, {
          detail: reason,
          notice: t.cameraNotice(reason),
        });
        const cur = currentQuestionRef.current;
        const record: CameraCheckRecord = {
          id: `cam-${phone ? "phone" : "down"}-${e.atMs}`,
          atMs: e.atMs,
          questionIndex: cur.index,
          questionLabel: cur.label,
          status: "flagged",
          flags: [phone ? t.tagPhone : t.tagLookingDown],
          reason,
          confidence: phone ? "medium" : "low",
          thumbnailDataUrl:
            frame && flaggedCountRef.current < MAX_FLAGGED_THUMBNAILS
              ? makeThumbnailDataUrl(frame)
              : undefined,
        };
        checksRef.current = [...checksRef.current, record];
        episodeCheckRef.current[phone ? "phone" : "down"] = record.id;
        flaggedCountRef.current += 1;
        setFlaggedChecks(flaggedCountRef.current);
        setLastFinding(reason);
        return;
      }
      // An episode ended: its entry now says how long it lasted.
      const phone = e.kind === "phone-end";
      const id = episodeCheckRef.current[phone ? "phone" : "down"];
      episodeCheckRef.current[phone ? "phone" : "down"] = null;
      const seconds = Math.max(1, Math.round(e.durationMs / 1000));
      const reason = phone ? t.phoneInView(seconds) : t.lookedDown(seconds);
      checksRef.current = checksRef.current.map((c) => (c.id === id ? { ...c, reason } : c));
    },
    [currentQuestionRef, flagOnce],
  );

  /**
   * The quick scan of the phone watch. Returns how long the detection took (ms),
   * or null when no scan was made (hidden tab, a full check running, an error).
   */
  const scanForPhoneUse = useCallback(async (): Promise<number | null> => {
    if (stoppedRef.current || inFlightRef.current) return null;
    if (typeof document !== "undefined" && document.hidden) return null;
    const video = videoRef.current;
    if (!video || video.readyState < 2 || video.videoWidth === 0 || video.videoHeight === 0) {
      return null;
    }
    inFlightRef.current = true;
    try {
      const scale = Math.min(1, PHONE_SCAN_WIDTH / video.videoWidth);
      const width = Math.max(160, Math.round(video.videoWidth * scale));
      const height = Math.max(120, Math.round(video.videoHeight * scale));
      const canvas = scanCanvasRef.current ?? document.createElement("canvas");
      scanCanvasRef.current = canvas;
      if (canvas.width !== width) canvas.width = width;
      if (canvas.height !== height) canvas.height = height;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (!ctx) return null;
      const began = performance.now();
      ctx.drawImage(video, 0, 0, width, height);
      const scan = await scanCanvasForPhoneUse(canvas);
      const took = performance.now() - began;
      if (stoppedRef.current) return null;
      const atMs = Math.max(0, Date.now() - startedAtRef.current);
      const step = stepPhoneWatch(watchRef.current, {
        atMs,
        ...scan,
        intervalMs: scanIntervalRef.current,
      });
      watchRef.current = step.state;
      for (const e of step.events) recordWatchEvent(e, canvas);
      return took;
    } catch (err) {
      // A missed scan only leaves a gap; the full checks report failures.
      console.warn("Phone scan failed", err);
      return null;
    } finally {
      inFlightRef.current = false;
    }
  }, [startedAtRef, recordWatchEvent]);

  useEffect(() => {
    if (!enabled) {
      stopTracks();
      setStatus("off");
      setModelsLoading(false);
      return;
    }

    stoppedRef.current = false;
    let cancelled = false;
    watchRef.current = newPhoneWatch();
    episodeCheckRef.current = { phone: null, down: null };
    scanIntervalRef.current = PHONE_SCAN_MS;
    scanCostRef.current = null;

    // The phone watch's scans, one after another. Each measures how long it took
    // and how late its timer fired, and sets the interval before the next one.
    let warmedUp = false;
    const scanLoop = () => {
      if (cancelled || stoppedRef.current) return;
      const interval = scanIntervalRef.current;
      const dueAt = performance.now() + interval;
      scanTimerRef.current = window.setTimeout(() => {
        const lateMs = performance.now() - dueAt;
        void scanForPhoneUse().then((took) => {
          if (took !== null && !warmedUp) {
            // The first scan warms the detector up and is slow: it doesn't count.
            warmedUp = true;
          } else if (took !== null) {
            const avg = scanCostRef.current;
            scanCostRef.current = avg === null ? took : avg * 0.7 + took * 0.3;
            scanIntervalRef.current = nextScanInterval({
              current: interval,
              avgScanMs: scanCostRef.current,
              lateMs,
            });
          }
          scanLoop();
        });
      }, interval);
    };

    const scheduleNext = (isFirst: boolean) => {
      if (cancelled || stoppedRef.current) return;
      const baseMs = Math.max(15, intervalSec) * 1000;
      const jitterMs = Math.random() * 10_000 - 5_000;
      const delay = isFirst
        ? FIRST_CHECK_DELAY_MS
        : Math.max(12_000, Math.round(baseMs + jitterMs));
      timerRef.current = window.setTimeout(() => {
        void captureAndAnalyze().finally(() => {
          scheduleNext(false);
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
              scheduleNext(true);
              window.clearTimeout(scanTimerRef.current);
              scanLoop();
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
  }, [
    enabled,
    intervalSec,
    attemptKey,
    captureAndAnalyze,
    scanForPhoneUse,
    onFlagEvent,
    stopTracks,
  ]);

  const retryCamera = useCallback(() => {
    stopTracks();
    setAttemptKey((k) => k + 1);
  }, [stopTracks]);

  const stopAndCollect = useCallback(() => {
    stoppedRef.current = true;
    stopTracks();
    // Episodes still in progress end with the test.
    for (const e of endPhoneWatch(watchRef.current)) recordWatchEvent(e, null);
    watchRef.current = newPhoneWatch();
    const checks = [...checksRef.current];
    const summary: CameraSummary = {
      enabled,
      permissionGranted: permissionGrantedRef.current,
      checksCompleted: checks.filter((c) => c.status !== "error").length,
      checksFailed: failedCountRef.current,
      flaggedChecks: flaggedCountRef.current,
    };
    return { checks, summary };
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
      checking,
      lastFinding,
      lastError,
      retryCamera,
    },
    stopAndCollect,
  };
}
