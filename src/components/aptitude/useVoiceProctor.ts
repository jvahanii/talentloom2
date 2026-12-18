import { useCallback, useEffect, useRef, useState } from "react";
import {
  FRAME_MS,
  endVoiceWatch,
  hearFrame,
  newVoiceWatch,
  stepVoice,
  type VoiceEpisode,
  type VoiceEvent,
  type VoiceSummary,
} from "@/lib/voiceWatch";
import type { IntegrityEventType } from "@/lib/aptitudeIntegrity";
import type { IntegrityText } from "@/lib/integrityText";

export type MicrophoneStatus =
  "off" | "requesting" | "active" | "denied" | "unavailable" | "stopped";

export interface VoiceMonitorState {
  enabled: boolean;
  status: MicrophoneStatus;
  /** Episodes of several voices so far. */
  flagged: number;
  lastFinding: string | null;
  lastError: string | null;
  retryMicrophone: () => void;
}

interface CurrentQuestionRef {
  index: number;
  label: string;
}

/** The analyser's frame: about 43 ms of sound at 48 kHz, enough for a low voice's pitch. */
const FFT_SIZE = 2048;

/**
 * Listens to the microphone during the test for more than one voice
 * (src/lib/voiceWatch.ts has the rules). The sound is looked at in the
 * browser, a frame at a time, and nothing of it is kept or sent: only how
 * long there was talking and when several voices were heard go into the report.
 */
export function useVoiceProctor({
  enabled,
  startedAtRef,
  currentQuestionRef,
  onFlagEvent,
  text,
}: {
  text: IntegrityText;
  enabled: boolean;
  startedAtRef: React.MutableRefObject<number>;
  currentQuestionRef: React.MutableRefObject<CurrentQuestionRef>;
  onFlagEvent: (type: IntegrityEventType, opts?: { detail?: string; notice?: string }) => void;
}): { state: VoiceMonitorState; stopAndCollect: () => VoiceSummary } {
  const [status, setStatus] = useState<MicrophoneStatus>(enabled ? "requesting" : "off");
  const [flagged, setFlagged] = useState(0);
  const [lastFinding, setLastFinding] = useState<string | null>(null);
  const [lastError, setLastError] = useState<string | null>(null);
  const [attemptKey, setAttemptKey] = useState(0);

  const streamRef = useRef<MediaStream | null>(null);
  const contextRef = useRef<AudioContext | null>(null);
  const timerRef = useRef<number | undefined>(undefined);
  const stoppedRef = useRef(false);
  const permissionGrantedRef = useRef(false);
  const watchRef = useRef(newVoiceWatch());
  const episodesRef = useRef<VoiceEpisode[]>([]);
  const openEpisodeRef = useRef<number | null>(null);
  const textRef = useRef(text);
  textRef.current = text;

  const stopAudio = useCallback(() => {
    window.clearInterval(timerRef.current);
    timerRef.current = undefined;
    const s = streamRef.current;
    if (s) {
      for (const track of s.getTracks()) {
        track.onended = null;
        track.stop();
      }
      streamRef.current = null;
    }
    const ctx = contextRef.current;
    contextRef.current = null;
    if (ctx) void ctx.close().catch(() => undefined);
  }, []);

  const record = useCallback(
    (e: VoiceEvent) => {
      const t = textRef.current;
      if (e.kind === "start") {
        const finding = t.voicesHeard(e.voices.length);
        const cur = currentQuestionRef.current;
        onFlagEvent("voice_several", { detail: finding, notice: t.voicesNotice });
        episodesRef.current = [
          ...episodesRef.current,
          {
            atMs: e.atMs,
            durationMs: 0,
            voices: e.voices.length,
            pitchesHz: e.voices.map((v) => Math.round(v.hz)),
            questionIndex: cur.index,
            questionLabel: cur.label,
          },
        ];
        openEpisodeRef.current = episodesRef.current.length - 1;
        setFlagged(episodesRef.current.length);
        setLastFinding(finding);
        return;
      }
      const i = openEpisodeRef.current;
      openEpisodeRef.current = null;
      if (i !== null) {
        episodesRef.current = episodesRef.current.map((ep, k) =>
          k === i ? { ...ep, durationMs: e.durationMs } : ep,
        );
      }
      setLastFinding(null);
    },
    [currentQuestionRef, onFlagEvent],
  );

  useEffect(() => {
    if (!enabled) {
      stopAudio();
      setStatus("off");
      return;
    }
    stoppedRef.current = false;
    let cancelled = false;
    watchRef.current = newVoiceWatch();
    openEpisodeRef.current = null;

    const start = async () => {
      if (
        typeof navigator === "undefined" ||
        !navigator.mediaDevices ||
        typeof navigator.mediaDevices.getUserMedia !== "function" ||
        typeof AudioContext === "undefined"
      ) {
        setStatus("unavailable");
        setLastError(textRef.current.noMicrophone);
        return;
      }
      setStatus("requesting");
      setLastError(null);
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: { channelCount: 1 },
          video: false,
        });
        if (cancelled || stoppedRef.current) {
          for (const tr of stream.getTracks()) tr.stop();
          return;
        }
        permissionGrantedRef.current = true;
        streamRef.current = stream;

        const ctx = new AudioContext();
        contextRef.current = ctx;
        void ctx.resume().catch(() => undefined);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = FFT_SIZE;
        ctx.createMediaStreamSource(stream).connect(analyser);
        const buffer = new Float32Array(analyser.fftSize);

        const [track] = stream.getAudioTracks();
        if (track) {
          track.onended = () => {
            if (stoppedRef.current || cancelled) return;
            setStatus("stopped");
            onFlagEvent("microphone_stopped", {
              detail: textRef.current.microphoneEnded,
              notice: textRef.current.microphoneEndedNotice,
            });
          };
        }

        timerRef.current = window.setInterval(() => {
          if (cancelled || stoppedRef.current || ctx.state !== "running") return;
          analyser.getFloatTimeDomainData(buffer);
          const atMs = Math.max(0, Date.now() - startedAtRef.current);
          const frame = hearFrame(watchRef.current, buffer, ctx.sampleRate);
          const step = stepVoice(watchRef.current, frame, atMs);
          watchRef.current = step.state;
          for (const e of step.events) record(e);
        }, FRAME_MS);
        setStatus("active");
      } catch (err) {
        if (cancelled || stoppedRef.current) return;
        const name = err instanceof DOMException ? err.name : "";
        if (name === "NotAllowedError" || name === "PermissionDeniedError") {
          setStatus("denied");
          setLastError(textRef.current.microphoneDeniedRetry);
        } else {
          setStatus("unavailable");
          setLastError(textRef.current.noMicrophone);
        }
      }
    };

    void start();
    return () => {
      cancelled = true;
      stoppedRef.current = true;
      stopAudio();
    };
  }, [enabled, attemptKey, onFlagEvent, record, startedAtRef, stopAudio]);

  const retryMicrophone = useCallback(() => {
    stopAudio();
    setAttemptKey((k) => k + 1);
  }, [stopAudio]);

  const stopAndCollect = useCallback((): VoiceSummary => {
    stoppedRef.current = true;
    stopAudio();
    const atMs = Math.max(0, Date.now() - startedAtRef.current);
    const end = endVoiceWatch(watchRef.current, atMs);
    for (const e of end.events) record(e);
    const talkMs = end.state.talkMs;
    watchRef.current = newVoiceWatch();
    return {
      enabled,
      permissionGranted: permissionGrantedRef.current,
      talkMs,
      episodes: [...episodesRef.current],
    };
  }, [enabled, record, startedAtRef, stopAudio]);

  return {
    state: { enabled, status, flagged, lastFinding, lastError, retryMicrophone },
    stopAndCollect,
  };
}
