import { useState, type ReactNode } from "react";
import {
  AlertTriangle,
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  EyeOff,
  Maximize2,
  MousePointerClick,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import {
  EVENT_LABELS,
  evaluateIntegrity,
  formatElapsed,
  formatIntegrityReportText,
  formatShortDuration,
  type IntegritySettings,
  type IntegritySnapshot,
} from "@/lib/aptitudeIntegrity";
import type { IntegrityMonitor } from "@/components/aptitude/useIntegrityMonitor";
import { BTN_PRIMARY, BTN_SECONDARY, LABEL, MUTED } from "@/components/aptitude/PuzzleParts";

/** Pre-test anti-cheat settings fieldset shown on each aptitude test's Intro screen. */
export function AntiCheatSetting({
  settings,
  setSettings,
  hasVisualPuzzles = false,
}: {
  settings: IntegritySettings;
  setSettings: (next: IntegritySettings) => void;
  /** True for Mensa / Matrigma where puzzles switch to protected canvas rendering. */
  hasVisualPuzzles?: boolean;
}) {
  return (
    <fieldset className="mt-6 rounded-[12px] border border-border bg-card px-4 py-4">
      <legend className="flex items-center gap-1.5 px-1 text-sm font-semibold">
        <ShieldCheck className="h-4 w-4 text-[#e86fa6]" aria-hidden />
        Anti-cheat &amp; integrity mode
      </legend>
      <label className="flex cursor-pointer items-start gap-2.5 text-[0.95rem]">
        <input
          type="checkbox"
          checked={settings.enabled}
          onChange={(e) => setSettings({ ...settings, enabled: e.target.checked })}
          className="mt-1 h-4 w-4 accent-[#e86fa6]"
        />
        <span>
          <span className="font-medium">Turn on anti-cheat monitoring</span>
          <span className={`block text-sm ${MUTED}`}>
            Recommended for hiring assessments. Hides “Show answer”, shields the screen if focus
            leaves the window, blocks copy &amp; right-click
            {hasVisualPuzzles ? ", renders puzzles on protected canvas" : ""}, and builds an
            integrity report at the end.
          </span>
        </span>
      </label>

      {settings.enabled && (
        <div className="mt-3 space-y-2.5 border-t border-border/70 pl-6 pt-3 text-sm">
          <label className="flex cursor-pointer items-start gap-2">
            <input
              type="checkbox"
              checked={settings.mouseOnly}
              onChange={(e) => setSettings({ ...settings, mouseOnly: e.target.checked })}
              className="mt-0.5 h-4 w-4 accent-[#e86fa6]"
            />
            <span>
              <span className="font-medium">Mouse / touch only (disable keyboard shortcuts)</span>
              <span className={`block text-xs ${MUTED}`}>
                Adds friction against shortcut tools. Uncheck if keyboard navigation is needed for
                accessibility.
              </span>
            </span>
          </label>
          <label className="flex cursor-pointer items-start gap-2">
            <input
              type="checkbox"
              checked={settings.requireFullscreen}
              onChange={(e) => setSettings({ ...settings, requireFullscreen: e.target.checked })}
              className="mt-0.5 h-4 w-4 accent-[#e86fa6]"
            />
            <span>
              <span className="font-medium">Request fullscreen mode</span>
              <span className={`block text-xs ${MUTED}`}>
                Enters fullscreen on start and flags exits to another window or split screen.
              </span>
            </span>
          </label>
        </div>
      )}
    </fieldset>
  );
}

/** Compact live status bar rendered above an active anti-cheat test session. */
export function IntegrityStatusBar({ monitor }: { monitor: IntegrityMonitor }) {
  if (!monitor.enabled) return null;
  const clean = monitor.eventCount === 0;
  return (
    <div className="mb-5 space-y-2">
      <div
        className={`flex flex-wrap items-center justify-between gap-2 rounded-[12px] border px-3.5 py-2 text-xs ${
          clean
            ? "border-emerald-600/35 bg-emerald-50/70 text-foreground dark:bg-emerald-950/25"
            : "border-amber-500/50 bg-amber-50/80 text-foreground dark:bg-amber-950/30"
        }`}
      >
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="inline-flex items-center gap-1.5 font-semibold">
            {clean ? (
              <ShieldCheck className="h-4 w-4 text-emerald-700 dark:text-emerald-400" aria-hidden />
            ) : (
              <ShieldAlert className="h-4 w-4 text-amber-700 dark:text-amber-400" aria-hidden />
            )}
            Anti-cheat active
          </span>
          {monitor.mouseOnly && (
            <span className="inline-flex items-center gap-1 text-foreground/80">
              <MousePointerClick className="h-3.5 w-3.5" aria-hidden />
              Mouse / touch only
            </span>
          )}
          <span className="font-mono font-semibold tabular-nums text-foreground/85">
            {clean
              ? "0 flags"
              : `${monitor.eventCount} ${monitor.eventCount === 1 ? "event" : "events"} logged`}
          </span>
        </div>

        {monitor.fullscreenSupported && !monitor.isFullscreen && (
          <button
            type="button"
            onClick={() => void monitor.enterFullscreen()}
            className="inline-flex items-center gap-1 rounded-[8px] border border-foreground/25 bg-background px-2.5 py-1 text-xs font-semibold text-foreground hover:border-foreground/50"
          >
            <Maximize2 className="h-3.5 w-3.5" aria-hidden />
            Enter fullscreen
          </button>
        )}
      </div>

      {monitor.lastNotice && (
        <div
          role="status"
          aria-live="polite"
          className="flex items-center gap-2 rounded-[10px] border border-[#e86fa6] bg-primary/15 px-3 py-2 text-xs font-medium text-foreground"
        >
          <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-[#c2185b] dark:text-[#ff8bbb]" />
          <span>{monitor.lastNotice}</span>
        </div>
      )}
    </div>
  );
}

/**
 * Wraps the active test content: disables text selection/drag in anti-cheat mode
 * and blurs + overlays the question immediately whenever focus leaves the window.
 */
export function IntegrityProtectedArea({
  monitor,
  children,
}: {
  monitor: IntegrityMonitor;
  children: ReactNode;
}) {
  if (!monitor.enabled) return <>{children}</>;

  return (
    <div
      className="relative select-none"
      onDragStart={(e) => e.preventDefault()}
      onCopy={(e) => e.preventDefault()}
    >
      <div
        className={
          monitor.shielded
            ? "pointer-events-none select-none opacity-25 blur-md transition duration-100"
            : "transition duration-100"
        }
        aria-hidden={monitor.shielded || undefined}
      >
        {children}
      </div>

      {monitor.shielded && (
        <div
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="integrity-shield-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 p-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-md rounded-[16px] border-2 border-[#e86fa6] bg-card p-6 shadow-xl">
            <div className="flex items-center gap-2 text-[#c2185b] dark:text-[#ff8bbb]">
              <EyeOff className="h-5 w-5 shrink-0" aria-hidden />
              <p className={LABEL}>Test paused — screen shielded</p>
            </div>
            <h2
              id="integrity-shield-title"
              className="mt-2 font-sans text-xl font-semibold tracking-tight text-foreground"
            >
              {monitor.shieldReason === "fullscreen"
                ? "Fullscreen mode was exited"
                : "Focus left the test window"}
            </h2>
            <p className={`mt-2 text-sm leading-relaxed ${MUTED}`}>
              {monitor.shieldReason === "fullscreen"
                ? "Exiting fullscreen is recorded in the integrity report. Return to fullscreen to continue."
                : "Switching tabs, opening another application, or clicking outside the test window is recorded in the integrity report. Stay inside this window until you finish."}
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => monitor.resumeFromShield()}
                className={BTN_PRIMARY}
              >
                {monitor.shieldReason === "fullscreen" && monitor.fullscreenSupported
                  ? "Return to fullscreen"
                  : "Resume test"}
              </button>
              {monitor.shieldReason === "fullscreen" && (
                <button
                  type="button"
                  onClick={() => monitor.resumeFromShield(true)}
                  className={BTN_SECONDARY}
                >
                  Continue anyway
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/** Recruiter-facing integrity report displayed on the Results screen after an anti-cheat session. */
export function IntegrityReportCard({
  snapshot,
  scoreSummary,
}: {
  snapshot: IntegritySnapshot;
  scoreSummary?: string;
}) {
  const report = evaluateIntegrity(snapshot);
  const [showTimeline, setShowTimeline] = useState(
    report.events.length > 0 && report.events.length <= 6,
  );
  const [showQuestions, setShowQuestions] = useState(false);
  const [copied, setCopied] = useState(false);

  const tone =
    report.verdict === "high"
      ? {
          border: "border-emerald-600/40",
          bg: "bg-emerald-50/60 dark:bg-emerald-950/20",
          badge: "bg-emerald-100 text-emerald-950 dark:bg-emerald-900/50 dark:text-emerald-200",
          Icon: ShieldCheck,
        }
      : report.verdict === "medium"
        ? {
            border: "border-amber-500/50",
            bg: "bg-amber-50/70 dark:bg-amber-950/20",
            badge: "bg-amber-100 text-amber-950 dark:bg-amber-900/50 dark:text-amber-200",
            Icon: AlertTriangle,
          }
        : {
            border: "border-rose-500/60",
            bg: "bg-rose-50/70 dark:bg-rose-950/25",
            badge: "bg-rose-100 text-rose-950 dark:bg-rose-900/50 dark:text-rose-200",
            Icon: ShieldAlert,
          };

  const copyReport = async () => {
    const text = formatIntegrityReportText(snapshot, report, scoreSummary);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      /* ignore clipboard refusal */
    }
  };

  return (
    <div className={`mt-8 rounded-[14px] border-2 ${tone.border} ${tone.bg} p-5`}>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <p className={`flex items-center gap-1.5 ${LABEL}`}>
            <tone.Icon className="h-3.5 w-3.5 text-foreground" aria-hidden />
            Integrity report
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <span className="font-mono text-2xl font-bold tabular-nums text-foreground">
              {report.score}
              <span className="text-base font-normal text-foreground/60">/100</span>
            </span>
            <span
              className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${tone.badge}`}
            >
              {report.verdictLabel}
            </span>
          </div>
          <p className="mt-1.5 max-w-2xl text-sm text-foreground/85">{report.summary}</p>
        </div>

        <button type="button" onClick={() => void copyReport()} className={BTN_SECONDARY}>
          {copied ? (
            <>
              <Check className="h-4 w-4 text-emerald-600" aria-hidden />
              Copied report
            </>
          ) : (
            <>
              <Copy className="h-4 w-4" aria-hidden />
              Copy report
            </>
          )}
        </button>
      </div>

      {/* Key metrics */}
      <dl className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-[10px] border border-border bg-card px-3 py-2.5">
          <dt className="text-xs text-foreground/70">Focus losses</dt>
          <dd className="mt-0.5 font-mono text-lg font-bold tabular-nums">
            {report.focusLossCount}
          </dd>
        </div>
        <div className="rounded-[10px] border border-border bg-card px-3 py-2.5">
          <dt className="text-xs text-foreground/70">Time away</dt>
          <dd className="mt-0.5 font-mono text-lg font-bold tabular-nums">
            {formatShortDuration(report.totalAwayMs)}
          </dd>
        </div>
        <div className="rounded-[10px] border border-border bg-card px-3 py-2.5">
          <dt className="text-xs text-foreground/70">Copy / menu blocked</dt>
          <dd className="mt-0.5 font-mono text-lg font-bold tabular-nums">
            {report.blockedActionCount}
          </dd>
        </div>
        <div className="rounded-[10px] border border-border bg-card px-3 py-2.5">
          <dt className="text-xs text-foreground/70">Screenshot / DevTools</dt>
          <dd className="mt-0.5 font-mono text-lg font-bold tabular-nums">
            {report.shortcutCount}
          </dd>
        </div>
      </dl>

      {/* Behavioral & security findings */}
      {report.flags.length > 0 && (
        <ul className="mt-4 space-y-2">
          {report.flags.map((flag) => (
            <li
              key={flag.id}
              className="rounded-[10px] border border-border bg-card px-3.5 py-2.5 text-sm"
            >
              <p className="font-semibold text-foreground">
                <span
                  className={
                    flag.severity === "critical"
                      ? "mr-2 inline-block h-2 w-2 rounded-full bg-rose-600 align-middle"
                      : flag.severity === "warning"
                        ? "mr-2 inline-block h-2 w-2 rounded-full bg-amber-500 align-middle"
                        : "mr-2 inline-block h-2 w-2 rounded-full bg-foreground/45 align-middle"
                  }
                  aria-hidden
                />
                {flag.title}
              </p>
              <p className="mt-0.5 pl-4 text-xs leading-relaxed text-foreground/80">
                {flag.detail}
              </p>
            </li>
          ))}
        </ul>
      )}

      {/* Expandable event timeline & per-question timing */}
      <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-border/70 pt-3 text-xs font-semibold">
        {report.events.length > 0 && (
          <button
            type="button"
            onClick={() => setShowTimeline((v) => !v)}
            className="inline-flex items-center gap-1 text-foreground hover:underline"
          >
            {showTimeline ? (
              <ChevronDown className="h-3.5 w-3.5" aria-hidden />
            ) : (
              <ChevronRight className="h-3.5 w-3.5" aria-hidden />
            )}
            Event timeline ({report.events.length})
          </button>
        )}
        {report.questions.length > 0 && (
          <button
            type="button"
            onClick={() => setShowQuestions((v) => !v)}
            className="inline-flex items-center gap-1 text-foreground hover:underline"
          >
            {showQuestions ? (
              <ChevronDown className="h-3.5 w-3.5" aria-hidden />
            ) : (
              <ChevronRight className="h-3.5 w-3.5" aria-hidden />
            )}
            Per-question timing ({report.questions.length})
          </button>
        )}
      </div>

      {showTimeline && report.events.length > 0 && (
        <ol className="mt-3 max-h-56 space-y-1.5 overflow-y-auto rounded-[10px] border border-border bg-card p-3 text-xs">
          {report.events.map((ev) => (
            <li key={ev.id} className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
              <span className="font-mono font-bold tabular-nums text-foreground/70">
                {formatElapsed(ev.atMs)}
              </span>
              <span className="font-semibold text-foreground">{ev.questionLabel}</span>
              <span className="text-foreground/85">{EVENT_LABELS[ev.type]}</span>
              {ev.durationMs !== undefined && ev.durationMs > 0 && (
                <span className="font-mono text-foreground/70">
                  ({formatShortDuration(ev.durationMs)} away)
                </span>
              )}
              {ev.detail && <span className="font-mono text-foreground/65">[{ev.detail}]</span>}
            </li>
          ))}
        </ol>
      )}

      {showQuestions && report.questions.length > 0 && (
        <div className="mt-3 max-h-64 overflow-auto rounded-[10px] border border-border bg-card">
          <table className="w-full border-collapse text-left text-xs">
            <thead className="sticky top-0 border-b border-border bg-muted/70 text-[11px] uppercase tracking-wide text-foreground">
              <tr>
                <th className="px-3 py-2">Item</th>
                <th className="px-2 py-2">Level / Group</th>
                <th className="px-2 py-2 text-right">Time</th>
                <th className="px-2 py-2 text-right">Away</th>
                <th className="px-2 py-2 text-right">Focus losses</th>
                <th className="px-3 py-2 text-right">Result</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {report.questions.map((q) => (
                <tr key={q.index}>
                  <td className="px-3 py-1.5 font-medium text-foreground">{q.label}</td>
                  <td className="px-2 py-1.5 text-foreground/75">{q.group ?? "—"}</td>
                  <td className="px-2 py-1.5 text-right font-mono tabular-nums">
                    {formatShortDuration(q.durationMs)}
                  </td>
                  <td
                    className={`px-2 py-1.5 text-right font-mono tabular-nums ${
                      q.awayMs >= 3000 ? "font-bold text-rose-700 dark:text-rose-400" : ""
                    }`}
                  >
                    {q.awayMs > 0 ? formatShortDuration(q.awayMs) : "—"}
                  </td>
                  <td className="px-2 py-1.5 text-right font-mono tabular-nums">
                    {q.focusLosses > 0 ? q.focusLosses : "—"}
                  </td>
                  <td className="px-3 py-1.5 text-right font-medium">
                    {q.correct === null
                      ? "Answered"
                      : q.unanswered
                        ? "Skipped"
                        : q.correct
                          ? "Right"
                          : "Wrong"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <p className="mt-3 text-xs leading-relaxed text-foreground/75">
        Remote monitoring detects tab switching, window blur, clipboard/shortcut attempts, and
        suspicious timing patterns. Because a second device (such as a phone camera) cannot be seen
        by any browser, pair high-stakes results with a 3–5 minute live verification check.
      </p>
    </div>
  );
}
