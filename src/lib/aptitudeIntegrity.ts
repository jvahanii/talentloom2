/* Anti-cheat & integrity evaluation engine for aptitude tests.
 * Collects browser focus, shortcut, and per-question behavioral signals
 * and computes a transparent integrity report for recruiters. */
import { SCAN_MS, SLOWED_FROM_MS } from "./cameraWatch";
import { en as INTEGRITY_EN } from "./integrityText/en";
import type { VoiceSummary } from "./voiceWatch";
import type { IntegrityText } from "./integrityText/types";

export type IntegrityEventType =
  | "tab_switch"
  | "window_blur"
  | "fullscreen_exit"
  | "copy_attempt"
  | "cut_attempt"
  | "paste_attempt"
  | "context_menu"
  | "screenshot_shortcut"
  | "devtools_shortcut"
  | "keyboard_blocked"
  | "automation_detected"
  | "camera_phone_detected"
  | "camera_multiple_people"
  | "camera_no_person"
  | "camera_blocked"
  | "camera_looking_away"
  | "camera_stream_stopped"
  | "voice_several"
  | "microphone_stopped";

export interface IntegrityEvent {
  id: string;
  type: IntegrityEventType;
  /** Milliseconds elapsed since the test started. */
  atMs: number;
  /** Duration spent away from the test window (for tab_switch / window_blur). */
  durationMs?: number;
  /** 0-based question/page index active when the event happened. */
  questionIndex: number;
  /** Human-readable question label (e.g. "Puzzle 4", "Question 7"). */
  questionLabel: string;
  /** Optional detail (e.g. shortcut pressed). */
  detail?: string;
}

export interface QuestionBehavior {
  index: number;
  label: string;
  group?: string;
  /** Total time spent on the question while active + away (ms). */
  durationMs: number;
  /** Time spent with focus away from the test window on this question (ms). */
  awayMs: number;
  /** Number of focus losses (tab switch / blur) while on this question. */
  focusLosses: number;
  /** Number of throttled pointer move samples recorded on this question. */
  pointerSamples: number;
  /** Whether the answer was right (null for personality / unscored). */
  correct: boolean | null;
  /** Whether the question was left unanswered. */
  unanswered?: boolean;
}

export interface CameraCheckRecord {
  id: string;
  /** Milliseconds elapsed since the test started. */
  atMs: number;
  questionIndex: number;
  questionLabel: string;
  status: "ok" | "flagged" | "error";
  personCount?: number;
  flags: string[];
  reason: string;
  confidence?: "low" | "medium" | "high";
  /** In-memory JPEG data URL kept only for flagged frames (never uploaded or persisted). */
  thumbnailDataUrl?: string;
}

export interface CameraSummary {
  enabled: boolean;
  permissionGranted: boolean;
  checksCompleted: number;
  checksFailed: number;
  flaggedChecks: number;
  /** The longest interval between two checks (ms): checks slow down on a busy computer. */
  longestIntervalMs?: number;
  /** Time the checks ran slower than every 2 s (ms). */
  slowedMs?: number;
  /** How long nobody was in front of the camera, in all (ms). */
  nobodyMs?: number;
  /** How long the camera was covered, dark or sent no new picture, in all (ms). */
  coveredMs?: number;
}

export interface IntegritySettings {
  enabled: boolean;
  /** Disable keyboard answer shortcuts (mouse/touch only) unless accessibility override is needed. */
  mouseOnly: boolean;
  /** Request fullscreen at start and warn if exited. */
  requireFullscreen: boolean;
  /**
   * Check a webcam frame about every 2 s (less often on a busy computer) for a phone,
   * a second person, leaving the frame, looking away or a covered lens.
   */
  cameraMonitoring: boolean;
  /**
   * Listen to the microphone, on the device, for more than one voice. Optional,
   * so settings saved before it existed still read as off.
   */
  microphoneMonitoring?: boolean;
}

export const DEFAULT_INTEGRITY_SETTINGS: IntegritySettings = {
  enabled: false,
  mouseOnly: true,
  requireFullscreen: true,
  cameraMonitoring: false,
  microphoneMonitoring: false,
};

export interface IntegritySnapshot {
  testName: string;
  startedAt: number;
  finishedAt: number;
  settings: IntegritySettings;
  fullscreenSupported: boolean;
  fullscreenEntered: boolean;
  events: IntegrityEvent[];
  questions: QuestionBehavior[];
  cameraChecks?: CameraCheckRecord[];
  cameraSummary?: CameraSummary;
  voiceSummary?: VoiceSummary;
}

export type IntegrityVerdict = "high" | "medium" | "low";

export interface IntegrityFlag {
  id: string;
  severity: "info" | "warning" | "critical";
  title: string;
  detail: string;
}

export interface IntegrityReport {
  score: number;
  verdict: IntegrityVerdict;
  verdictLabel: string;
  summary: string;
  totalAwayMs: number;
  focusLossCount: number;
  blockedActionCount: number;
  shortcutCount: number;
  fullscreenExitCount: number;
  cameraFlagCount: number;
  cameraChecks: CameraCheckRecord[];
  cameraSummary?: CameraSummary;
  voiceSummary?: VoiceSummary;
  flags: IntegrityFlag[];
  events: IntegrityEvent[];
  questions: QuestionBehavior[];
  counts: Record<IntegrityEventType, number>;
}

/** Talking heard for this long in all is mentioned in the report. */
export const TALKING_NOTED_MS = 20_000;

/** The events' names in English; the report takes them from its IntegrityText. */
export const EVENT_LABELS: Record<IntegrityEventType, string> = INTEGRITY_EN.events;

/** Formats elapsed milliseconds as "+mm:ss". */
export function formatElapsed(ms: number): string {
  const totalSec = Math.max(0, Math.round(ms / 1000));
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `+${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

/** Formats a short duration like "14s" or "1m 12s". */
/** A finding's detail, with how long it lasted in all when that is known. */
function withTotal(t: IntegrityText, detail: string, totalMs: number | undefined): string {
  return totalMs && totalMs >= 1000
    ? `${detail} ${t.totalTime(formatShortDuration(totalMs))}`
    : detail;
}

export function formatShortDuration(ms: number): string {
  const sec = Math.max(0, Math.round(ms / 1000));
  if (sec < 60) return `${sec}s`;
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return s === 0 ? `${m}m` : `${m}m ${s}s`;
}

function emptyCounts(): Record<IntegrityEventType, number> {
  return {
    tab_switch: 0,
    window_blur: 0,
    fullscreen_exit: 0,
    copy_attempt: 0,
    cut_attempt: 0,
    paste_attempt: 0,
    context_menu: 0,
    screenshot_shortcut: 0,
    devtools_shortcut: 0,
    keyboard_blocked: 0,
    automation_detected: 0,
    camera_phone_detected: 0,
    camera_multiple_people: 0,
    camera_no_person: 0,
    camera_blocked: 0,
    camera_looking_away: 0,
    camera_stream_stopped: 0,
    voice_several: 0,
    microphone_stopped: 0,
  };
}

/**
 * Evaluates raw monitoring events and per-question behavioral metrics into a
 * transparent integrity score (0–100), risk verdict, and recruiter-readable flags.
 */
export function evaluateIntegrity(
  snapshot: IntegritySnapshot,
  t: IntegrityText = INTEGRITY_EN,
): IntegrityReport {
  const counts = emptyCounts();
  let totalAwayMs = 0;

  for (const ev of snapshot.events) {
    counts[ev.type] += 1;
    if ((ev.type === "tab_switch" || ev.type === "window_blur") && ev.durationMs) {
      totalAwayMs += ev.durationMs;
    }
  }

  const focusLossCount = counts.tab_switch + counts.window_blur;
  const blockedActionCount =
    counts.copy_attempt + counts.cut_attempt + counts.paste_attempt + counts.context_menu;
  const shortcutCount = counts.screenshot_shortcut + counts.devtools_shortcut;
  const fullscreenExitCount = counts.fullscreen_exit;
  const cameraFlagCount =
    counts.camera_phone_detected +
    counts.camera_multiple_people +
    counts.camera_no_person +
    counts.camera_blocked +
    counts.camera_looking_away +
    counts.camera_stream_stopped;

  let penalty = 0;
  const flags: IntegrityFlag[] = [];

  // 1. Focus losses & tab switches
  if (focusLossCount > 0) {
    const baseFocusPenalty = counts.tab_switch * 14 + counts.window_blur * 10;
    const awayPenalty = Math.min(30, Math.floor(totalAwayMs / 5000) * 4);
    penalty += Math.min(55, baseFocusPenalty + awayPenalty);
    flags.push({
      id: "focus-loss",
      severity: focusLossCount >= 3 || totalAwayMs >= 15_000 ? "critical" : "warning",
      title: t.focusLossTitle(focusLossCount),
      detail: t.focusLossDetail(
        totalAwayMs > 0 ? formatShortDuration(totalAwayMs) : null,
        counts.tab_switch,
        counts.window_blur,
      ),
    });
  }

  // 2. Screenshot / DevTools shortcuts
  if (counts.screenshot_shortcut > 0) {
    penalty += Math.min(35, counts.screenshot_shortcut * 18);
    flags.push({
      id: "screenshot-shortcut",
      severity: "critical",
      title: t.screenshotTitle(counts.screenshot_shortcut),
      detail: t.screenshotDetail,
    });
  }

  if (counts.devtools_shortcut > 0) {
    penalty += Math.min(30, counts.devtools_shortcut * 18);
    flags.push({
      id: "devtools-shortcut",
      severity: "critical",
      title: t.devtoolsTitle(counts.devtools_shortcut),
      detail: t.devtoolsDetail,
    });
  }

  // 3. Copy / Cut / Paste / Right-click
  if (blockedActionCount > 0) {
    const copyPen = (counts.copy_attempt + counts.cut_attempt + counts.paste_attempt) * 10;
    const ctxPen = counts.context_menu * 4;
    penalty += Math.min(25, copyPen + ctxPen);
    flags.push({
      id: "blocked-clipboard",
      severity: counts.copy_attempt + counts.paste_attempt > 0 ? "warning" : "info",
      title: t.clipboardTitle(blockedActionCount),
      detail: t.clipboardDetail(
        counts.copy_attempt + counts.cut_attempt,
        counts.paste_attempt,
        counts.context_menu,
      ),
    });
  }

  // 4. Fullscreen exits
  if (fullscreenExitCount > 0) {
    penalty += Math.min(20, fullscreenExitCount * 8);
    flags.push({
      id: "fullscreen-exit",
      severity: fullscreenExitCount >= 2 ? "warning" : "info",
      title: t.fullscreenTitle(fullscreenExitCount),
      detail: t.fullscreenDetail,
    });
  }

  // 5. Automation / WebDriver signal
  if (counts.automation_detected > 0) {
    penalty += 35;
    flags.push({
      id: "automation",
      severity: "critical",
      title: t.automationTitle,
      detail: t.automationDetail,
    });
  }

  // 6. Behavioral pattern: prolonged focus loss on questions answered correctly
  const blurThenCorrect = snapshot.questions.filter(
    (q) => q.correct === true && q.focusLosses > 0 && q.awayMs >= 3000,
  );
  if (blurThenCorrect.length >= 2) {
    penalty += Math.min(25, blurThenCorrect.length * 8);
    flags.push({
      id: "blur-then-correct",
      severity: "critical",
      title: t.awayThenRightTitle(blurThenCorrect.length),
      detail: t.awayThenRightDetail(
        `${blurThenCorrect
          .slice(0, 5)
          .map((q) => t.awayItem(q.label, formatShortDuration(q.awayMs)))
          .join(", ")}${blurThenCorrect.length > 5 ? "…" : ""}`,
      ),
    });
  }

  // 7. Behavioral pattern: long motionless pause followed by right answer (possible phone / second-device AI)
  const motionlessRight = snapshot.questions.filter(
    (q) =>
      q.correct === true &&
      q.durationMs >= 14_000 &&
      q.awayMs < 2000 &&
      q.pointerSamples <= 2 &&
      isHarderGroup(q.group),
  );
  if (motionlessRight.length >= 3) {
    penalty += Math.min(20, motionlessRight.length * 5);
    flags.push({
      id: "motionless-pauses",
      severity: "warning",
      title: t.motionlessTitle(motionlessRight.length),
      detail: t.motionlessDetail,
    });
  }

  // 8. Behavioral pattern: impossibly fast streak on cognitive items
  const ultraFastRight = snapshot.questions.filter(
    (q) => q.correct === true && q.durationMs > 0 && q.durationMs < 1500,
  );
  if (ultraFastRight.length >= 3) {
    penalty += 15;
    flags.push({
      id: "ultra-fast",
      severity: "warning",
      title: t.tooFastTitle(ultraFastRight.length),
      detail: t.tooFastDetail,
    });
  }

  // 9. Camera proctoring findings
  if (counts.camera_phone_detected > 0) {
    penalty += Math.min(50, counts.camera_phone_detected * 30);
    flags.push({
      id: "camera-phone",
      severity: "critical",
      title: t.phoneTitle(counts.camera_phone_detected),
      detail: t.phoneDetail,
    });
  }

  if (counts.camera_multiple_people > 0) {
    penalty += Math.min(45, counts.camera_multiple_people * 25);
    flags.push({
      id: "camera-multiple-people",
      severity: "critical",
      title: t.peopleTitle(counts.camera_multiple_people),
      detail: t.peopleDetail,
    });
  }

  if (counts.camera_blocked > 0) {
    penalty += Math.min(30, counts.camera_blocked * 15);
    flags.push({
      id: "camera-blocked",
      severity: "warning",
      title: t.coveredTitle(counts.camera_blocked),
      detail: withTotal(t, t.coveredDetail, snapshot.cameraSummary?.coveredMs),
    });
  }

  if (counts.camera_no_person > 0) {
    penalty += Math.min(25, counts.camera_no_person * 12);
    flags.push({
      id: "camera-absent",
      severity: counts.camera_no_person >= 2 ? "warning" : "info",
      title: t.nobodyTitle(counts.camera_no_person),
      detail: withTotal(t, t.nobodyDetail, snapshot.cameraSummary?.nobodyMs),
    });
  }

  if (counts.camera_looking_away > 0) {
    // Only apply penalty when looking away repeats (single glance can be natural).
    if (counts.camera_looking_away >= 2) {
      penalty += Math.min(20, (counts.camera_looking_away - 1) * 6);
    }
    flags.push({
      id: "camera-looking-away",
      severity: counts.camera_looking_away >= 3 ? "warning" : "info",
      title: t.lookingAwayTitle(counts.camera_looking_away),
      detail: t.lookingAwayDetail,
    });
  }

  if (counts.camera_stream_stopped > 0) {
    penalty += 25;
    flags.push({
      id: "camera-stopped",
      severity: "warning",
      title: t.cameraStoppedTitle,
      detail: t.cameraStoppedDetail,
    });
  }

  if (snapshot.cameraSummary?.enabled && !snapshot.cameraSummary.permissionGranted) {
    penalty += 15;
    flags.push({
      id: "camera-denied",
      severity: "warning",
      title: t.cameraNotAllowedTitle,
      detail: t.cameraNotAllowedDetail,
    });
  }

  // 10. Microphone findings
  if (counts.voice_several > 0) {
    penalty += Math.min(45, counts.voice_several * 25);
    flags.push({
      id: "voice-several",
      severity: "critical",
      title: t.voicesTitle(counts.voice_several),
      detail: t.voicesDetail,
    });
  }

  if (counts.microphone_stopped > 0) {
    penalty += 20;
    flags.push({
      id: "microphone-stopped",
      severity: "warning",
      title: t.microphoneStoppedTitle,
      detail: t.microphoneStoppedDetail,
    });
  }

  const voice = snapshot.voiceSummary;
  if (voice?.enabled && !voice.permissionGranted) {
    penalty += 15;
    flags.push({
      id: "microphone-denied",
      severity: "warning",
      title: t.microphoneNotAllowedTitle,
      detail: t.microphoneNotAllowedDetail,
    });
  }

  // Talking alone is no proof of anything (some read aloud), but a reviewer
  // should know of it when there was much of it: no penalty.
  if (voice?.enabled && voice.talkMs >= TALKING_NOTED_MS) {
    flags.push({
      id: "voice-talking",
      severity: "info",
      title: t.talkingTitle(formatShortDuration(voice.talkMs)),
      detail: t.talkingDetail,
    });
  }

  // The checks slowed down on a busy computer: the reviewer should know the
  // camera was watched less closely. Not the candidate's doing, so no penalty.
  const longest = snapshot.cameraSummary?.longestIntervalMs ?? 0;
  if (snapshot.cameraSummary?.enabled && longest >= SLOWED_FROM_MS) {
    flags.push({
      id: "camera-slowed",
      severity: "info",
      title: t.slowedTitle(Math.round(longest / 1000)),
      detail: t.slowedDetail(formatShortDuration(snapshot.cameraSummary.slowedMs ?? 0)),
    });
  }

  const score = Math.max(0, Math.min(100, Math.round(100 - penalty)));
  const verdict: IntegrityVerdict = score >= 80 ? "high" : score >= 50 ? "medium" : "low";
  const verdictLabel = t.verdicts[verdict];

  const summary =
    flags.length === 0
      ? t.summaryClean
      : verdict === "high"
        ? t.summaryHigh
        : verdict === "medium"
          ? t.summaryMedium
          : t.summaryLow;

  return {
    score,
    verdict,
    verdictLabel,
    summary,
    totalAwayMs,
    focusLossCount,
    blockedActionCount,
    shortcutCount,
    fullscreenExitCount,
    cameraFlagCount,
    cameraChecks: snapshot.cameraChecks ?? [],
    cameraSummary: snapshot.cameraSummary,
    voiceSummary: snapshot.voiceSummary,
    flags,
    events: snapshot.events,
    questions: snapshot.questions,
    counts,
  };
}

/** "2 voices for about 40 s (about 110 Hz, 215 Hz)": pitches help tell the voices apart. */
export function voiceEpisodeText(t: IntegrityText, ep: VoiceSummary["episodes"][number]): string {
  const seconds = Math.max(1, Math.round(ep.durationMs / 1000));
  return `${t.voiceEpisode(ep.voices, seconds)} (${ep.pitchesHz.map((hz) => `~${hz} Hz`).join(", ")})`;
}

function isHarderGroup(group?: string): boolean {
  if (!group) return true;
  const lower = group.toLowerCase();
  if (lower.includes("very easy") || lower === "easy") return false;
  return true;
}

/** Formats a plain-text integrity summary suitable for pasting into candidate notes. */
export function formatIntegrityReportText(
  snapshot: IntegritySnapshot,
  report: IntegrityReport,
  scoreSummary?: string,
  t: IntegrityText = INTEGRITY_EN,
): string {
  const lines: string[] = [
    t.textHeading,
    t.textTest(snapshot.testName),
    ...(scoreSummary ? [t.textResult(scoreSummary)] : []),
    t.textScore(report.score, report.verdictLabel),
    t.textDuration(formatShortDuration(snapshot.finishedAt - snapshot.startedAt)),
    t.textFocus(report.focusLossCount, formatShortDuration(report.totalAwayMs)),
    t.textBlocked(report.blockedActionCount, report.shortcutCount, report.fullscreenExitCount),
    t.textMode(
      snapshot.settings.mouseOnly,
      snapshot.settings.cameraMonitoring ? SCAN_MS / 1000 : null,
    ),
  ];

  if (snapshot.cameraSummary?.enabled) {
    lines.push(
      t.textCamera(snapshot.cameraSummary.checksCompleted, snapshot.cameraSummary.flaggedChecks),
    );
  }

  if (snapshot.voiceSummary?.enabled) {
    lines.push(
      t.textMicrophone(
        formatShortDuration(snapshot.voiceSummary.talkMs),
        snapshot.voiceSummary.episodes.length,
      ),
    );
  }

  if (report.flags.length > 0) {
    lines.push("", t.textFindings);
    for (const f of report.flags) {
      lines.push(`- [${t.severities[f.severity]}] ${f.title}: ${f.detail}`);
    }
  } else {
    lines.push("", t.textNoFindings);
  }

  if (report.cameraChecks.length > 0) {
    lines.push("", t.textCameraLog);
    for (const c of report.cameraChecks.slice(0, 30)) {
      const tag =
        c.status === "flagged"
          ? t.statusFlagged
          : c.status === "error"
            ? t.statusError
            : t.statusOk;
      lines.push(`- ${formatElapsed(c.atMs)} · ${c.questionLabel} [${tag}]: ${c.reason}`);
    }
  }

  const episodes = report.voiceSummary?.episodes ?? [];
  if (episodes.length > 0) {
    lines.push("", t.textVoiceLog);
    for (const ep of episodes.slice(0, 30)) {
      lines.push(`- ${formatElapsed(ep.atMs)} · ${ep.questionLabel}: ${voiceEpisodeText(t, ep)}`);
    }
  }

  if (report.events.length > 0) {
    lines.push("", t.textTimeline);
    for (const ev of report.events.slice(0, 30)) {
      const dur = ev.durationMs ? ` ${t.awayFor(formatShortDuration(ev.durationMs))}` : "";
      const det = ev.detail ? ` — ${ev.detail}` : "";
      lines.push(
        `- ${formatElapsed(ev.atMs)} · ${ev.questionLabel}: ${t.events[ev.type]}${dur}${det}`,
      );
    }
    if (report.events.length > 30) {
      lines.push(`- ${t.textMore(report.events.length - 30)}`);
    }
  }

  return lines.join("\n");
}
