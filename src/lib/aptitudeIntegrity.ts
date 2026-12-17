/* Anti-cheat & integrity evaluation engine for aptitude tests.
 * Collects browser focus, shortcut, and per-question behavioral signals
 * and computes a transparent integrity report for recruiters. */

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
  | "camera_stream_stopped";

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
}

export interface IntegritySettings {
  enabled: boolean;
  /** Disable keyboard answer shortcuts (mouse/touch only) unless accessibility override is needed. */
  mouseOnly: boolean;
  /** Request fullscreen at start and warn if exited. */
  requireFullscreen: boolean;
  /** Periodically analyze webcam snapshots (~30s) for phones, second person, or leaving frame. */
  cameraMonitoring: boolean;
  /** Nominal interval in seconds between camera snapshots (randomized ±5s). */
  cameraIntervalSec: number;
}

export const DEFAULT_INTEGRITY_SETTINGS: IntegritySettings = {
  enabled: false,
  mouseOnly: true,
  requireFullscreen: true,
  cameraMonitoring: false,
  cameraIntervalSec: 30,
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
  flags: IntegrityFlag[];
  events: IntegrityEvent[];
  questions: QuestionBehavior[];
  counts: Record<IntegrityEventType, number>;
}

export const EVENT_LABELS: Record<IntegrityEventType, string> = {
  tab_switch: "Switched browser tab",
  window_blur: "Focus left test window",
  fullscreen_exit: "Exited fullscreen mode",
  copy_attempt: "Copy attempt blocked",
  cut_attempt: "Cut attempt blocked",
  paste_attempt: "Paste attempt blocked",
  context_menu: "Right-click menu blocked",
  screenshot_shortcut: "Screenshot shortcut detected",
  devtools_shortcut: "Developer tools shortcut detected",
  keyboard_blocked: "Keyboard shortcut ignored (mouse-only)",
  automation_detected: "Browser automation signal detected",
  camera_phone_detected: "Camera check: phone or camera visible",
  camera_multiple_people: "Camera check: multiple people in frame",
  camera_no_person: "Camera check: no person visible in frame",
  camera_blocked: "Camera check: lens covered or dark",
  camera_looking_away: "Camera check: head turned away from screen",
  camera_stream_stopped: "Camera disconnected during test",
};

/** Formats elapsed milliseconds as "+mm:ss". */
export function formatElapsed(ms: number): string {
  const totalSec = Math.max(0, Math.round(ms / 1000));
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `+${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

/** Formats a short duration like "14s" or "1m 12s". */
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
  };
}

/**
 * Evaluates raw monitoring events and per-question behavioral metrics into a
 * transparent integrity score (0–100), risk verdict, and recruiter-readable flags.
 */
export function evaluateIntegrity(snapshot: IntegritySnapshot): IntegrityReport {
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
      title: `Left test window ${focusLossCount} ${focusLossCount === 1 ? "time" : "times"}`,
      detail:
        totalAwayMs > 0
          ? `Total time outside the test window: ${formatShortDuration(totalAwayMs)} (${counts.tab_switch} tab ${counts.tab_switch === 1 ? "switch" : "switches"}, ${counts.window_blur} window focus ${counts.window_blur === 1 ? "loss" : "losses"}).`
          : `${counts.tab_switch} tab ${counts.tab_switch === 1 ? "switch" : "switches"}, ${counts.window_blur} window focus ${counts.window_blur === 1 ? "loss" : "losses"}.`,
    });
  }

  // 2. Screenshot / DevTools shortcuts
  if (counts.screenshot_shortcut > 0) {
    penalty += Math.min(35, counts.screenshot_shortcut * 18);
    flags.push({
      id: "screenshot-shortcut",
      severity: "critical",
      title: `Screenshot shortcut detected (${counts.screenshot_shortcut}×)`,
      detail:
        "A screenshot key combination (such as PrintScreen or Snipping shortcut) was pressed during the test.",
    });
  }

  if (counts.devtools_shortcut > 0) {
    penalty += Math.min(30, counts.devtools_shortcut * 18);
    flags.push({
      id: "devtools-shortcut",
      severity: "critical",
      title: `Developer tools shortcut detected (${counts.devtools_shortcut}×)`,
      detail: "A browser inspector or view-source shortcut was pressed during the test.",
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
      title: `${blockedActionCount} blocked clipboard or menu ${blockedActionCount === 1 ? "attempt" : "attempts"}`,
      detail: `Copy/cut: ${counts.copy_attempt + counts.cut_attempt}, Paste: ${counts.paste_attempt}, Right-click: ${counts.context_menu}.`,
    });
  }

  // 4. Fullscreen exits
  if (fullscreenExitCount > 0) {
    penalty += Math.min(20, fullscreenExitCount * 8);
    flags.push({
      id: "fullscreen-exit",
      severity: fullscreenExitCount >= 2 ? "warning" : "info",
      title: `Exited fullscreen ${fullscreenExitCount} ${fullscreenExitCount === 1 ? "time" : "times"}`,
      detail: "Leaving fullscreen can indicate switching to another application or split screen.",
    });
  }

  // 5. Automation / WebDriver signal
  if (counts.automation_detected > 0) {
    penalty += 35;
    flags.push({
      id: "automation",
      severity: "critical",
      title: "Browser automation detected",
      detail:
        "The browser reported an automated/WebDriver session. Verify the result in a live follow-up.",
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
      title: `Answered correctly after leaving window on ${blurThenCorrect.length} questions`,
      detail: `Questions: ${blurThenCorrect
        .slice(0, 5)
        .map((q) => `${q.label} (${formatShortDuration(q.awayMs)} away)`)
        .join(", ")}${blurThenCorrect.length > 5 ? "…" : ""}.`,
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
      title: `Long motionless pauses before ${motionlessRight.length} correct answers`,
      detail:
        "Repeated 14s+ pauses with almost no mouse/touch movement before solving harder items can occur when consulting a second device. Consider a brief live verification.",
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
      title: `${ultraFastRight.length} correct answers under 1.5 seconds`,
      detail: "Multiple rapid correct answers faster than typical visual inspection time.",
    });
  }

  // 9. Camera proctoring findings
  if (counts.camera_phone_detected > 0) {
    penalty += Math.min(50, counts.camera_phone_detected * 30);
    flags.push({
      id: "camera-phone",
      severity: "critical",
      title: `Phone or camera spotted in webcam frame (${counts.camera_phone_detected}×)`,
      detail:
        "Periodic AI snapshot analysis spotted a phone, camera, or secondary device during the test. Always confirm with a brief live follow-up.",
    });
  }

  if (counts.camera_multiple_people > 0) {
    penalty += Math.min(45, counts.camera_multiple_people * 25);
    flags.push({
      id: "camera-multiple-people",
      severity: "critical",
      title: `Multiple people spotted in webcam frame (${counts.camera_multiple_people}×)`,
      detail:
        "More than one person appeared in the camera frame during the test. Verify whether assistance occurred or someone simply walked past.",
    });
  }

  if (counts.camera_blocked > 0) {
    penalty += Math.min(30, counts.camera_blocked * 15);
    flags.push({
      id: "camera-blocked",
      severity: "warning",
      title: `Webcam covered or too dark (${counts.camera_blocked}×)`,
      detail: "One or more snapshots were obstructed or completely dark.",
    });
  }

  if (counts.camera_no_person > 0) {
    penalty += Math.min(25, counts.camera_no_person * 12);
    flags.push({
      id: "camera-absent",
      severity: counts.camera_no_person >= 2 ? "warning" : "info",
      title: `No person visible in webcam frame (${counts.camera_no_person}×)`,
      detail: "The test-taker was not visible in front of the camera during one or more checks.",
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
      title: `Head turned away from screen (${counts.camera_looking_away}×)`,
      detail:
        "Local face-landmark check noticed the head turned sideways or pitched down. Occasional glances are normal; repeated turns can indicate a second screen or phone.",
    });
  }

  if (counts.camera_stream_stopped > 0) {
    penalty += 25;
    flags.push({
      id: "camera-stopped",
      severity: "warning",
      title: "Webcam stream disconnected mid-test",
      detail: "Camera access ended before the test finished.",
    });
  }

  if (snapshot.cameraSummary?.enabled && !snapshot.cameraSummary.permissionGranted) {
    penalty += 15;
    flags.push({
      id: "camera-denied",
      severity: "warning",
      title: "Camera permission was not granted",
      detail:
        "Camera check mode was turned on, but the browser did not receive webcam access so visual checks could not run.",
    });
  }

  const score = Math.max(0, Math.min(100, Math.round(100 - penalty)));
  const verdict: IntegrityVerdict = score >= 80 ? "high" : score >= 50 ? "medium" : "low";
  const verdictLabel =
    verdict === "high"
      ? "High integrity"
      : verdict === "medium"
        ? "Review recommended"
        : "Flagged — verify live";

  const summary =
    flags.length === 0
      ? "No integrity anomalies were detected during this session."
      : verdict === "high"
        ? "Minor activity was logged, with no strong signs of external assistance."
        : verdict === "medium"
          ? "Some focus, shortcut, or camera events occurred. Review the timeline below before relying on the score."
          : "Multiple integrity signals were detected. We recommend a 3–5 minute live verification test in an interview.";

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
    flags,
    events: snapshot.events,
    questions: snapshot.questions,
    counts,
  };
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
): string {
  const lines: string[] = [
    `Talentloom Aptitude Integrity Report`,
    `Test: ${snapshot.testName}`,
    ...(scoreSummary ? [`Result: ${scoreSummary}`] : []),
    `Integrity score: ${report.score}/100 (${report.verdictLabel})`,
    `Duration: ${formatShortDuration(snapshot.finishedAt - snapshot.startedAt)}`,
    `Focus losses: ${report.focusLossCount} (time away: ${formatShortDuration(report.totalAwayMs)})`,
    `Blocked actions (copy/paste/menu): ${report.blockedActionCount} | Screenshot/DevTools keys: ${report.shortcutCount} | Fullscreen exits: ${report.fullscreenExitCount}`,
    `Mode: Anti-cheat ON${snapshot.settings.mouseOnly ? " · Mouse/touch only" : " · Keyboard allowed"}${snapshot.settings.cameraMonitoring ? ` · Camera checks (~${snapshot.settings.cameraIntervalSec}s)` : ""}`,
  ];

  if (snapshot.cameraSummary?.enabled) {
    lines.push(
      `Local camera checks: ${snapshot.cameraSummary.checksCompleted} completed, ${snapshot.cameraSummary.flaggedChecks} flagged (processed locally in browser, zero images sent or stored)`,
    );
  }

  if (report.flags.length > 0) {
    lines.push("", "Findings:");
    for (const f of report.flags) {
      lines.push(`- [${f.severity.toUpperCase()}] ${f.title}: ${f.detail}`);
    }
  } else {
    lines.push("", "Findings: None — clean session.");
  }

  if (report.cameraChecks.length > 0) {
    lines.push("", "Camera check log (no images retained):");
    for (const c of report.cameraChecks.slice(0, 30)) {
      const tag = c.status === "flagged" ? "FLAG" : c.status === "error" ? "ERR" : "OK";
      lines.push(`- ${formatElapsed(c.atMs)} · ${c.questionLabel} [${tag}]: ${c.reason}`);
    }
  }

  if (report.events.length > 0) {
    lines.push("", "Event timeline:");
    for (const ev of report.events.slice(0, 30)) {
      const dur = ev.durationMs ? ` (${formatShortDuration(ev.durationMs)} away)` : "";
      const det = ev.detail ? ` — ${ev.detail}` : "";
      lines.push(
        `- ${formatElapsed(ev.atMs)} · ${ev.questionLabel}: ${EVENT_LABELS[ev.type]}${dur}${det}`,
      );
    }
    if (report.events.length > 30) {
      lines.push(`- …and ${report.events.length - 30} more events`);
    }
  }

  return lines.join("\n");
}
