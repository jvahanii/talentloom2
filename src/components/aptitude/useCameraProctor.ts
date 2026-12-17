import { useCallback, useEffect, useRef, useState } from "react";
import { analyzeCameraSnapshot } from "@/lib/aptitudeCamera.functions";
import type { CameraCheckRecord, CameraSummary, IntegrityEventType } from "@/lib/aptitudeIntegrity";

export type CameraStatus = "off" | "requesting" | "active" | "denied" | "unavailable" | "stopped";

export interface CameraMonitorState {
  enabled: boolean;
  status: CameraStatus;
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
const JPEG_QUALITY = 0.65;
const FIRST_CHECK_DELAY_MS = 5_000;

/**
 * Manages webcam access and periodic server-side AI snapshot analysis (~every 30s, randomized ±5s).
 * Never stores captured frames — only structured text findings are kept for the integrity report.
 */
export function useCameraProctor({
  enabled,
  intervalSec,
  startedAtRef,
  currentQuestionRef,
  onFlagEvent,
}: {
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
  const timerRef = useRef<number | undefined>(undefined);
  const inFlightRef = useRef(false);
  const stoppedRef = useRef(false);
  const permissionGrantedRef = useRef(false);
  const checksRef = useRef<CameraCheckRecord[]>([]);
  const failedCountRef = useRef(0);
  const flaggedCountRef = useRef(0);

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
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.drawImage(video, 0, 0, width, height);

      const dataUrl = canvas.toDataURL("image/jpeg", JPEG_QUALITY);
      const imageBase64 = dataUrl.replace(/^data:image\/jpeg;base64,/, "");

      const result = await analyzeCameraSnapshot({
        data: {
          mimeType: "image/jpeg",
          imageBase64,
          questionLabel: cur.label,
        },
      });

      if (stoppedRef.current) return;

      const labels: string[] = [];
      if (result.phoneOrCameraDetected) {
        labels.push("Phone / camera");
        onFlagEvent("camera_phone_detected", {
          detail: result.reason,
          notice: `Camera check flagged: ${result.reason}`,
        });
      }
      if (result.multiplePeopleDetected) {
        labels.push(`${result.personCount} people`);
        onFlagEvent("camera_multiple_people", {
          detail: result.reason,
          notice: `Camera check flagged: ${result.reason}`,
        });
      }
      if (result.cameraBlockedOrDark) {
        labels.push("Camera blocked/dark");
        onFlagEvent("camera_blocked", {
          detail: result.reason,
          notice: `Camera check flagged: ${result.reason}`,
        });
      }
      if (result.candidateAbsent) {
        labels.push("No person visible");
        onFlagEvent("camera_no_person", {
          detail: result.reason,
          notice: `Camera check flagged: ${result.reason}`,
        });
      }

      const flagged = labels.length > 0;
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
      const message = err instanceof Error ? err.message : "Camera check failed temporarily.";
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
  }, [startedAtRef, currentQuestionRef, onFlagEvent]);

  useEffect(() => {
    if (!enabled) {
      stopTracks();
      setStatus("off");
      return;
    }

    stoppedRef.current = false;
    let cancelled = false;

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
        setLastError("Webcam API is not available in this browser.");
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
              detail: "Webcam stream ended before test finished",
              notice: "Camera disconnected — recorded in integrity report.",
            });
          };
        }

        setStatus("active");
        scheduleNext(true);
      } catch (err) {
        if (cancelled || stoppedRef.current) return;
        const name = err instanceof DOMException ? err.name : "";
        if (name === "NotAllowedError" || name === "PermissionDeniedError") {
          setStatus("denied");
          setLastError("Camera permission denied. Allow camera access or retry.");
        } else {
          setStatus("unavailable");
          setLastError("No webcam detected or camera is busy in another app.");
        }
      }
    };

    void startCamera();

    return () => {
      cancelled = true;
      stoppedRef.current = true;
      stopTracks();
    };
  }, [enabled, intervalSec, attemptKey, captureAndAnalyze, onFlagEvent, stopTracks]);

  const retryCamera = useCallback(() => {
    stopTracks();
    setAttemptKey((k) => k + 1);
  }, [stopTracks]);

  const stopAndCollect = useCallback(() => {
    stoppedRef.current = true;
    stopTracks();
    const checks = [...checksRef.current];
    const summary: CameraSummary = {
      enabled,
      permissionGranted: permissionGrantedRef.current,
      checksCompleted: checks.filter((c) => c.status !== "error").length,
      checksFailed: failedCountRef.current,
      flaggedChecks: flaggedCountRef.current,
    };
    return { checks, summary };
  }, [enabled, stopTracks]);

  return {
    state: {
      enabled,
      status,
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
