import { useCallback, useEffect, useRef, useState } from "react";
import { useCameraProctor, type CameraMonitorState } from "@/components/aptitude/useCameraProctor";
import { useVoiceProctor, type VoiceMonitorState } from "@/components/aptitude/useVoiceProctor";
import { INTEGRITY_EN, type IntegrityText } from "@/lib/integrityText";
import {
  type IntegrityEvent,
  type IntegrityEventType,
  type IntegritySettings,
  type IntegritySnapshot,
  type QuestionBehavior,
} from "@/lib/aptitudeIntegrity";

/** How long a permission prompt may keep the focus without it counting as leaving the test. */
const PERMISSION_GRACE_MS = 30_000;

export interface QuestionOutcome {
  index: number;
  label: string;
  group?: string;
  correct: boolean | null;
  unanswered?: boolean;
}

export interface IntegrityMonitor {
  /** What the anti-cheat parts say, in the test's language. */
  text: IntegrityText;
  enabled: boolean;
  mouseOnly: boolean;
  shielded: boolean;
  shieldReason: "focus" | "fullscreen" | null;
  isFullscreen: boolean;
  fullscreenSupported: boolean;
  eventCount: number;
  focusLossCount: number;
  lastNotice: string | null;
  camera: CameraMonitorState;
  voice: VoiceMonitorState;
  enterFullscreen: () => Promise<void>;
  resumeFromShield: (skipFullscreen?: boolean) => void;
  /** Finalizes all timings and returns a snapshot for the Results screen. */
  finalize: (outcomes?: QuestionOutcome[]) => IntegritySnapshot;
}

/** Requests browser fullscreen safely (never throws inside restricted iframes). */
export async function requestTestFullscreen(): Promise<boolean> {
  if (typeof document === "undefined") return false;
  const el = document.documentElement;
  if (!el || typeof el.requestFullscreen !== "function") return false;
  if (document.fullscreenElement) return true;
  try {
    await el.requestFullscreen();
    return true;
  } catch {
    return false;
  }
}

export function exitTestFullscreen(): void {
  if (typeof document === "undefined") return;
  if (document.fullscreenElement && typeof document.exitFullscreen === "function") {
    void document.exitFullscreen().catch(() => {
      /* ignore */
    });
  }
}

export function useIntegrityMonitor({
  testName,
  settings,
  active,
  questionIndex,
  questionLabel,
  questionGroup,
  text = INTEGRITY_EN,
}: {
  testName: string;
  /** The anti-cheat texts in the test's language; English if not given. */
  text?: IntegrityText;
  settings: IntegritySettings;
  active: boolean;
  questionIndex: number;
  questionLabel: string;
  questionGroup?: string;
}): IntegrityMonitor {
  const enabled = settings.enabled && active;
  const startedAtRef = useRef<number>(Date.now());
  const eventsRef = useRef<IntegrityEvent[]>([]);
  const questionsRef = useRef<Map<number, QuestionBehavior>>(new Map());
  const currentRef = useRef<{
    index: number;
    label: string;
    group?: string;
    enteredAt: number;
  }>({
    index: questionIndex,
    label: questionLabel,
    group: questionGroup,
    enteredAt: Date.now(),
  });
  const awayRef = useRef<{ startedAt: number; type: "tab_switch" | "window_blur" } | null>(null);
  const lastPointerRef = useRef<number>(0);
  const fullscreenEnteredRef = useRef<boolean>(false);
  const noticeTimerRef = useRef<number | undefined>(undefined);
  const textRef = useRef(text);
  textRef.current = text;

  const [shieldReason, setShieldReason] = useState<"focus" | "fullscreen" | null>(null);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(
    () => typeof document !== "undefined" && !!document.fullscreenElement,
  );
  const [eventCount, setEventCount] = useState(0);
  const [focusLossCount, setFocusLossCount] = useState(0);
  const [lastNotice, setLastNotice] = useState<string | null>(null);

  const fullscreenSupported =
    typeof document !== "undefined" &&
    typeof document.documentElement?.requestFullscreen === "function" &&
    document.fullscreenEnabled !== false;

  const ensureQuestion = useCallback((index: number, label: string, group?: string) => {
    const existing = questionsRef.current.get(index);
    if (existing) {
      if (label) existing.label = label;
      if (group !== undefined) existing.group = group;
      return existing;
    }
    const created: QuestionBehavior = {
      index,
      label,
      group,
      durationMs: 0,
      awayMs: 0,
      focusLosses: 0,
      pointerSamples: 0,
      correct: null,
    };
    questionsRef.current.set(index, created);
    return created;
  }, []);

  const flashNotice = useCallback((msg: string) => {
    setLastNotice(msg);
    window.clearTimeout(noticeTimerRef.current);
    noticeTimerRef.current = window.setTimeout(() => setLastNotice(null), 4500);
  }, []);

  const pushEvent = useCallback(
    (
      type: IntegrityEventType,
      opts?: { durationMs?: number; detail?: string; notice?: string },
    ) => {
      const now = Date.now();
      const cur = currentRef.current;
      const ev: IntegrityEvent = {
        id: `${now}-${eventsRef.current.length}`,
        type,
        atMs: Math.max(0, now - startedAtRef.current),
        durationMs: opts?.durationMs,
        questionIndex: cur.index,
        questionLabel: cur.label,
        detail: opts?.detail,
      };
      eventsRef.current = [...eventsRef.current, ev];
      setEventCount(eventsRef.current.length);
      if (type === "tab_switch" || type === "window_blur") {
        setFocusLossCount((c) => c + 1);
      }
      if (opts?.notice) flashNotice(opts.notice);
    },
    [flashNotice],
  );

  const cameraProctor = useCameraProctor({
    enabled: enabled && settings.cameraMonitoring,
    startedAtRef,
    currentQuestionRef: currentRef,
    onFlagEvent: pushEvent,
    text,
  });

  const voiceProctor = useVoiceProctor({
    enabled: enabled && settings.microphoneMonitoring === true,
    startedAtRef,
    currentQuestionRef: currentRef,
    onFlagEvent: pushEvent,
    text,
  });

  // While the browser asks for the camera or the microphone, its prompt has the
  // focus: that is not leaving the test. (The setting asks before the test, so
  // this matters only when the permission was not given then.) Only for a
  // while: a device that never gets going must not switch the watch off.
  const askingSinceRef = useRef<number | null>(null);
  const asking =
    cameraProctor.state.status === "requesting" || voiceProctor.state.status === "requesting";
  if (!asking) askingSinceRef.current = null;
  else if (askingSinceRef.current === null) askingSinceRef.current = Date.now();

  // Flush time into the previous question whenever the active question changes.
  useEffect(() => {
    const now = Date.now();
    const prev = currentRef.current;
    if (prev.index !== questionIndex) {
      const prevRec = ensureQuestion(prev.index, prev.label, prev.group);
      prevRec.durationMs += Math.max(0, now - prev.enteredAt);
      currentRef.current = {
        index: questionIndex,
        label: questionLabel,
        group: questionGroup,
        enteredAt: now,
      };
    } else {
      currentRef.current.label = questionLabel;
      currentRef.current.group = questionGroup;
    }
    ensureQuestion(questionIndex, questionLabel, questionGroup);
  }, [questionIndex, questionLabel, questionGroup, ensureQuestion]);

  // Check automation signal once when monitoring starts.
  useEffect(() => {
    if (!enabled) return;
    if (typeof navigator !== "undefined" && navigator.webdriver) {
      pushEvent("automation_detected", { detail: "navigator.webdriver=true" });
    }
    if (document.fullscreenElement) {
      fullscreenEnteredRef.current = true;
      setIsFullscreen(true);
    }
  }, [enabled, pushEvent]);

  // Core browser monitoring listeners.
  useEffect(() => {
    if (!enabled) return;

    const closeAwayPeriod = () => {
      const away = awayRef.current;
      if (!away) return;
      awayRef.current = null;
      const dur = Math.max(0, Date.now() - away.startedAt);
      const cur = currentRef.current;
      const rec = ensureQuestion(cur.index, cur.label, cur.group);
      rec.awayMs += dur;
      rec.focusLosses += 1;
      pushEvent(away.type, {
        durationMs: dur,
        notice: textRef.current.awayNotice(
          textRef.current.events[away.type],
          Math.max(1, Math.round(dur / 1000)),
        ),
      });
    };

    const startAwayPeriod = (type: "tab_switch" | "window_blur") => {
      setShieldReason("focus");
      if (!awayRef.current) {
        awayRef.current = { startedAt: Date.now(), type };
      } else if (type === "tab_switch") {
        // Upgrade window_blur to tab_switch if document also hid immediately after.
        awayRef.current.type = "tab_switch";
      }
    };

    const onVisibility = () => {
      if (document.hidden) startAwayPeriod("tab_switch");
      else if (document.hasFocus()) closeAwayPeriod();
    };

    const onBlur = () => {
      const since = askingSinceRef.current;
      if (since !== null && Date.now() - since < PERMISSION_GRACE_MS && !document.hidden) return;
      startAwayPeriod(document.hidden ? "tab_switch" : "window_blur");
    };

    const onFocus = () => {
      if (!document.hidden) closeAwayPeriod();
    };

    const onFullscreenChange = () => {
      const fs = !!document.fullscreenElement;
      setIsFullscreen(fs);
      if (fs) {
        fullscreenEnteredRef.current = true;
        setShieldReason((r) => (r === "fullscreen" ? null : r));
      } else if (fullscreenEnteredRef.current) {
        pushEvent("fullscreen_exit", {
          notice: textRef.current.fullscreenExitNotice,
        });
        if (settings.requireFullscreen) {
          setShieldReason((r) => r ?? "fullscreen");
        }
      }
    };

    const onCopy = (e: ClipboardEvent) => {
      e.preventDefault();
      pushEvent("copy_attempt", { notice: textRef.current.copyBlocked });
    };

    const onCut = (e: ClipboardEvent) => {
      e.preventDefault();
      pushEvent("cut_attempt", { notice: textRef.current.cutBlocked });
    };

    const onPaste = (e: ClipboardEvent) => {
      e.preventDefault();
      pushEvent("paste_attempt", { notice: textRef.current.pasteBlocked });
    };

    const onContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      pushEvent("context_menu", { notice: textRef.current.menuBlocked });
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const k = e.key.toUpperCase();
      const ctrlOrMeta = e.ctrlKey || e.metaKey;

      // Screenshot shortcuts (OS may intercept before browser, but capture whenever visible).
      if (
        e.key === "PrintScreen" ||
        (e.metaKey && e.shiftKey && ["3", "4", "5", "S"].includes(k)) ||
        (e.ctrlKey && e.shiftKey && k === "S")
      ) {
        e.preventDefault();
        const label =
          e.key === "PrintScreen" ? "PrintScreen" : `${e.metaKey ? "Meta" : "Ctrl"}+Shift+${k}`;
        pushEvent("screenshot_shortcut", {
          detail: label,
          notice: textRef.current.screenshotNotice(label),
        });
        return;
      }

      // DevTools & view-source shortcuts.
      if (
        e.key === "F12" ||
        (ctrlOrMeta && e.shiftKey && ["I", "J", "C"].includes(k)) ||
        (ctrlOrMeta && k === "U")
      ) {
        e.preventDefault();
        const label =
          e.key === "F12"
            ? "F12"
            : `${e.metaKey ? "Cmd" : "Ctrl"}+${e.shiftKey ? "Shift+" : ""}${k}`;
        pushEvent("devtools_shortcut", {
          detail: label,
          notice: textRef.current.devtoolsBlocked,
        });
        return;
      }

      // Copy / Cut / Select-all / Print shortcuts.
      if (ctrlOrMeta && ["C", "X", "A", "P", "S"].includes(k)) {
        e.preventDefault();
        pushEvent(k === "X" ? "cut_attempt" : "copy_attempt", {
          detail: `${e.metaKey ? "Cmd" : "Ctrl"}+${k}`,
          notice: textRef.current.shortcutsBlocked,
        });
      }
    };

    const onPointerMove = () => {
      const now = Date.now();
      if (now - lastPointerRef.current < 400) return;
      lastPointerRef.current = now;
      const cur = currentRef.current;
      const rec = ensureQuestion(cur.index, cur.label, cur.group);
      rec.pointerSamples += 1;
    };

    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("blur", onBlur);
    window.addEventListener("focus", onFocus);
    document.addEventListener("fullscreenchange", onFullscreenChange);
    document.addEventListener("copy", onCopy, true);
    document.addEventListener("cut", onCut, true);
    document.addEventListener("paste", onPaste, true);
    document.addEventListener("contextmenu", onContextMenu, true);
    window.addEventListener("keydown", onKeyDown, true);
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("blur", onBlur);
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("fullscreenchange", onFullscreenChange);
      document.removeEventListener("copy", onCopy, true);
      document.removeEventListener("cut", onCut, true);
      document.removeEventListener("paste", onPaste, true);
      document.removeEventListener("contextmenu", onContextMenu, true);
      window.removeEventListener("keydown", onKeyDown, true);
      window.removeEventListener("pointermove", onPointerMove);
      window.clearTimeout(noticeTimerRef.current);
    };
  }, [enabled, settings.requireFullscreen, ensureQuestion, pushEvent]);

  // Clean up fullscreen when leaving the test.
  useEffect(() => {
    return () => {
      if (fullscreenEnteredRef.current) exitTestFullscreen();
    };
  }, []);

  const enterFullscreen = useCallback(async () => {
    const ok = await requestTestFullscreen();
    if (ok) {
      fullscreenEnteredRef.current = true;
      setIsFullscreen(true);
      setShieldReason((r) => (r === "fullscreen" ? null : r));
    }
  }, []);

  const resumeFromShield = useCallback(
    (skipFullscreen = false) => {
      if (!skipFullscreen && shieldReason === "fullscreen" && fullscreenSupported) {
        void enterFullscreen();
      }
      setShieldReason(null);
    },
    [shieldReason, fullscreenSupported, enterFullscreen],
  );

  const finalize = useCallback(
    (outcomes?: QuestionOutcome[]): IntegritySnapshot => {
      const now = Date.now();
      // Close any active away interval.
      if (awayRef.current) {
        const away = awayRef.current;
        awayRef.current = null;
        const dur = Math.max(0, now - away.startedAt);
        const cur = currentRef.current;
        const rec = ensureQuestion(cur.index, cur.label, cur.group);
        rec.awayMs += dur;
        rec.focusLosses += 1;
        eventsRef.current = [
          ...eventsRef.current,
          {
            id: `${now}-${eventsRef.current.length}`,
            type: away.type,
            atMs: Math.max(0, now - startedAtRef.current),
            durationMs: dur,
            questionIndex: cur.index,
            questionLabel: cur.label,
          },
        ];
      }

      // Flush current question duration.
      const cur = currentRef.current;
      const curRec = ensureQuestion(cur.index, cur.label, cur.group);
      curRec.durationMs += Math.max(0, now - cur.enteredAt);
      cur.enteredAt = now;

      // Merge correctness outcomes.
      if (outcomes) {
        for (const o of outcomes) {
          const rec = ensureQuestion(o.index, o.label, o.group);
          rec.correct = o.correct;
          rec.unanswered = o.unanswered;
        }
      }

      if (fullscreenEnteredRef.current) {
        exitTestFullscreen();
      }

      const cameraResult = settings.cameraMonitoring ? cameraProctor.stopAndCollect() : null;
      const voiceSummary = settings.microphoneMonitoring
        ? voiceProctor.stopAndCollect()
        : undefined;
      const questions = [...questionsRef.current.values()].sort((a, b) => a.index - b.index);

      return {
        testName,
        startedAt: startedAtRef.current,
        finishedAt: now,
        settings,
        fullscreenSupported,
        fullscreenEntered: fullscreenEnteredRef.current,
        events: [...eventsRef.current],
        questions,
        cameraChecks: cameraResult?.checks,
        cameraSummary: cameraResult?.summary,
        voiceSummary,
      };
    },
    [testName, settings, fullscreenSupported, ensureQuestion, cameraProctor, voiceProctor],
  );

  return {
    text,
    enabled,
    mouseOnly: enabled && settings.mouseOnly,
    shielded: enabled && shieldReason !== null,
    shieldReason,
    isFullscreen,
    fullscreenSupported,
    eventCount,
    focusLossCount,
    lastNotice,
    camera: cameraProctor.state,
    voice: voiceProctor.state,
    enterFullscreen,
    resumeFromShield,
    finalize,
  };
}
