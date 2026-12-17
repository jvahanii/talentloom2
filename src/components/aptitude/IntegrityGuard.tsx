import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  AlertTriangle,
  Camera,
  CameraOff,
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  Eye,
  EyeOff,
  Maximize2,
  MousePointerClick,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  X,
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

const CAMERA_INTERVAL_OPTIONS = [20, 30, 45] as const;

/** Renders a mirrored live video element bound to an active MediaStream. */
function LiveVideoPreview({
  stream,
  className = "",
}: {
  stream: MediaStream | null;
  className?: string;
}) {
  const ref = useRef<HTMLVideoElement | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.srcObject = stream;
    if (stream) {
      void el.play().catch(() => {
        /* ignore */
      });
    }
    return () => {
      el.srcObject = null;
    };
  }, [stream]);

  return (
    <video
      ref={ref}
      autoPlay
      muted
      playsInline
      aria-label="Live webcam preview"
      className={`-scale-x-100 rounded-[8px] border border-border bg-black object-cover ${className}`}
    />
  );
}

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
  const [testingCam, setTestingCam] = useState(false);
  const [testStream, setTestStream] = useState<MediaStream | null>(null);
  const [testCamError, setTestCamError] = useState<string | null>(null);

  useEffect(() => {
    if (!testingCam || !settings.enabled || !settings.cameraMonitoring) {
      setTestStream(null);
      return;
    }

    let cancelled = false;
    let activeStream: MediaStream | null = null;
    setTestCamError(null);

    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices ||
      typeof navigator.mediaDevices.getUserMedia !== "function"
    ) {
      setTestCamError("Webcam is not supported in this browser.");
      return;
    }

    void navigator.mediaDevices
      .getUserMedia({
        video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: "user" },
        audio: false,
      })
      .then((s) => {
        if (cancelled) {
          for (const t of s.getTracks()) t.stop();
          return;
        }
        activeStream = s;
        setTestStream(s);
      })
      .catch((err) => {
        if (cancelled) return;
        const name = err instanceof DOMException ? err.name : "";
        setTestCamError(
          name === "NotAllowedError" || name === "PermissionDeniedError"
            ? "Camera permission denied. Allow camera access in your browser bar."
            : "Could not open webcam. Check that no other app is using it.",
        );
      });

    return () => {
      cancelled = true;
      if (activeStream) {
        for (const t of activeStream.getTracks()) t.stop();
      }
      setTestStream(null);
    };
  }, [testingCam, settings.enabled, settings.cameraMonitoring]);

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
        <div className="mt-3 space-y-3 border-t border-border/70 pl-6 pt-3 text-sm">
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

          <div className="space-y-2">
            <label className="flex cursor-pointer items-start gap-2">
              <input
                type="checkbox"
                checked={settings.cameraMonitoring}
                onChange={(e) => {
                  const checked = e.target.checked;
                  setSettings({ ...settings, cameraMonitoring: checked });
                  if (!checked) setTestingCam(false);
                }}
                className="mt-0.5 h-4 w-4 accent-[#e86fa6]"
              />
              <span>
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <Camera className="h-3.5 w-3.5 text-[#e86fa6]" aria-hidden />
                  Local webcam check (in-browser, every ~{settings.cameraIntervalSec}s)
                </span>
                <span className={`block text-xs ${MUTED}`}>
                  Runs locally in your browser via MediaPipe (video only, no audio). Checks face
                  count (0 or 2+), phone visibility, head turned away, and covered lens. Images
                  never leave your device — clean frames are discarded immediately, and only flagged
                  snapshots are shown temporarily in the report.
                </span>
              </span>
            </label>

            {settings.cameraMonitoring && (
              <div className="space-y-2.5 pl-6">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className={MUTED}>Check interval:</span>
                  {CAMERA_INTERVAL_OPTIONS.map((sec) => (
                    <button
                      key={sec}
                      type="button"
                      onClick={() => setSettings({ ...settings, cameraIntervalSec: sec })}
                      aria-pressed={settings.cameraIntervalSec === sec}
                      className={`rounded-[7px] border px-2 py-0.5 font-mono font-semibold transition-colors ${
                        settings.cameraIntervalSec === sec
                          ? "border-[#e86fa6] bg-primary/20 text-foreground"
                          : "border-border bg-background text-foreground/75 hover:border-foreground/50"
                      }`}
                    >
                      ~{sec}s
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setTestingCam((v) => !v)}
                    className="ml-auto inline-flex items-center gap-1 rounded-[7px] border border-foreground/25 bg-background px-2.5 py-0.5 font-semibold text-foreground hover:border-foreground/50"
                  >
                    <Camera className="h-3.5 w-3.5" aria-hidden />
                    {testingCam ? "Stop preview" : "Test camera"}
                  </button>
                </div>

                {testingCam && (
                  <div className="rounded-[10px] border border-border bg-background p-2.5">
                    {testCamError ? (
                      <p className="text-xs text-[#c2185b] dark:text-[#ff8bbb]">{testCamError}</p>
                    ) : testStream ? (
                      <div className="flex flex-wrap items-center gap-3">
                        <LiveVideoPreview stream={testStream} className="h-24 w-32" />
                        <p className={`max-w-xs text-xs ${MUTED}`}>
                          Camera is ready. Make sure your face is clearly lit and visible. The
                          preview closes automatically when you press Start.
                        </p>
                      </div>
                    ) : (
                      <p className={`text-xs ${MUTED}`}>Requesting camera permission…</p>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </fieldset>
  );
}

/** Compact live status bar rendered above an active anti-cheat test session. */
export function IntegrityStatusBar({ monitor }: { monitor: IntegrityMonitor }) {
  const [showPreview, setShowPreview] = useState(true);
  if (!monitor.enabled) return null;
  const clean = monitor.eventCount === 0;
  const cam = monitor.camera;
  const camProblem =
    cam.enabled &&
    (cam.status === "denied" || cam.status === "unavailable" || cam.status === "stopped");

  return (
    <div className="mb-5 space-y-2">
      <div
        className={`flex flex-wrap items-center justify-between gap-2 rounded-[12px] border px-3.5 py-2 text-xs ${
          clean && !camProblem
            ? "border-emerald-600/35 bg-emerald-50/70 text-foreground dark:bg-emerald-950/25"
            : "border-amber-500/50 bg-amber-50/80 text-foreground dark:bg-amber-950/30"
        }`}
      >
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="inline-flex items-center gap-1.5 font-semibold">
            {clean && !camProblem ? (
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
          {cam.enabled && (
            <span
              className={`inline-flex items-center gap-1.5 font-medium ${
                camProblem || cam.flaggedChecks > 0
                  ? "text-[#c2185b] dark:text-[#ff8bbb]"
                  : "text-foreground/85"
              }`}
            >
              {camProblem ? (
                <CameraOff className="h-3.5 w-3.5" aria-hidden />
              ) : (
                <Camera className="h-3.5 w-3.5" aria-hidden />
              )}
              {cam.status === "requesting"
                ? "Starting camera…"
                : cam.status === "active"
                  ? cam.modelsLoading
                    ? "Loading local vision models…"
                    : cam.checking
                      ? "Running local check…"
                      : `Local camera on · ${cam.checksCompleted} ${cam.checksCompleted === 1 ? "check" : "checks"}${cam.flaggedChecks > 0 ? ` (${cam.flaggedChecks} flagged)` : ""}`
                  : cam.status === "denied"
                    ? "Camera permission denied"
                    : cam.status === "stopped"
                      ? "Camera disconnected"
                      : "Camera unavailable"}
            </span>
          )}
          <span className="font-mono font-semibold tabular-nums text-foreground/85">
            {clean
              ? "0 flags"
              : `${monitor.eventCount} ${monitor.eventCount === 1 ? "event" : "events"} logged`}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {cam.enabled && cam.status === "active" && cam.stream && (
            <button
              type="button"
              onClick={() => setShowPreview((v) => !v)}
              className="inline-flex items-center gap-1 rounded-[8px] border border-foreground/25 bg-background px-2.5 py-1 text-xs font-semibold text-foreground hover:border-foreground/50"
            >
              {showPreview ? (
                <>
                  <EyeOff className="h-3.5 w-3.5" aria-hidden />
                  Hide cam
                </>
              ) : (
                <>
                  <Eye className="h-3.5 w-3.5" aria-hidden />
                  Show cam
                </>
              )}
            </button>
          )}
          {camProblem && (
            <button
              type="button"
              onClick={cam.retryCamera}
              className="inline-flex items-center gap-1 rounded-[8px] border border-foreground/25 bg-background px-2.5 py-1 text-xs font-semibold text-foreground hover:border-foreground/50"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden />
              Retry camera
            </button>
          )}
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
      </div>

      {cam.enabled && cam.status === "active" && cam.stream && showPreview && (
        <div className="flex items-center justify-between gap-3 rounded-[10px] border border-border bg-card px-3 py-2">
          <div className="flex items-center gap-3">
            <LiveVideoPreview stream={cam.stream} className="h-14 w-20 shrink-0" />
            <div className="text-xs">
              <p className="font-semibold text-foreground">
                Local webcam monitoring active (browser-only, no audio)
              </p>
              <p className={MUTED}>
                Frames are checked on your device and never uploaded. Only flagged snapshots are
                shown temporarily in the report at the end.
              </p>
            </div>
          </div>
        </div>
      )}

      {cam.enabled && cam.lastError && (
        <div
          role="status"
          aria-live="polite"
          className="flex items-center gap-2 rounded-[10px] border border-amber-500/60 bg-amber-50/80 px-3 py-2 text-xs font-medium text-foreground dark:bg-amber-950/30"
        >
          <CameraOff className="h-3.5 w-3.5 shrink-0 text-amber-700 dark:text-amber-400" />
          <span>{cam.lastError}</span>
        </div>
      )}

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
  const [showCameraLog, setShowCameraLog] = useState(
    report.cameraChecks.some((c) => c.status === "flagged"),
  );
  const [showQuestions, setShowQuestions] = useState(false);
  const [copied, setCopied] = useState(false);
  const [clearedPhotos, setClearedPhotos] = useState(false);
  const [zoomedPhotoId, setZoomedPhotoId] = useState<string | null>(null);

  const flaggedPhotos = clearedPhotos
    ? []
    : report.cameraChecks.filter((c) => c.status === "flagged" && Boolean(c.thumbnailDataUrl));
  const zoomedPhoto = flaggedPhotos.find((c) => c.id === zoomedPhotoId) ?? null;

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
      <dl
        className={`mt-5 grid grid-cols-2 gap-3 ${
          report.cameraSummary?.enabled ? "sm:grid-cols-5" : "sm:grid-cols-4"
        }`}
      >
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
        {report.cameraSummary?.enabled && (
          <div className="rounded-[10px] border border-border bg-card px-3 py-2.5">
            <dt className="text-xs text-foreground/70">Camera checks</dt>
            <dd className="mt-0.5 font-mono text-lg font-bold tabular-nums">
              {report.cameraSummary.checksCompleted}
              {report.cameraSummary.flaggedChecks > 0 && (
                <span className="ml-1 text-xs font-semibold text-rose-700 dark:text-rose-400">
                  ({report.cameraSummary.flaggedChecks} flagged)
                </span>
              )}
            </dd>
          </div>
        )}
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

      {/* Flagged webcam snapshots (in-memory only, never uploaded) */}
      {flaggedPhotos.length > 0 && (
        <div className="mt-5 rounded-[12px] border border-rose-500/40 bg-card p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
                <Camera className="h-4 w-4 text-rose-600 dark:text-rose-400" aria-hidden />
                Flagged snapshots ({flaggedPhotos.length})
              </p>
              <p className={`mt-0.5 text-xs ${MUTED}`}>
                Held temporarily in browser memory only (never uploaded or saved). Click any image
                to enlarge.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setZoomedPhotoId(null);
                setClearedPhotos(true);
              }}
              className="inline-flex items-center gap-1 rounded-[8px] border border-border bg-background px-2.5 py-1 text-xs font-semibold text-foreground/80 hover:border-foreground/50 hover:text-foreground"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden />
              Clear snapshots
            </button>
          </div>

          <ul className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {flaggedPhotos.map((chk) => (
              <li
                key={chk.id}
                className="overflow-hidden rounded-[10px] border border-border bg-background"
              >
                <button
                  type="button"
                  onClick={() => setZoomedPhotoId(chk.id)}
                  className="group relative block w-full overflow-hidden bg-black text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e86fa6]"
                >
                  <img
                    src={chk.thumbnailDataUrl}
                    alt={`Flagged snapshot at ${formatElapsed(chk.atMs)} on ${chk.questionLabel}`}
                    className="aspect-[4/3] w-full object-cover transition-transform duration-150 group-hover:scale-[1.02]"
                  />
                  <span className="absolute left-2 top-2 rounded bg-black/75 px-1.5 py-0.5 font-mono text-[11px] font-bold text-white">
                    {formatElapsed(chk.atMs)}
                  </span>
                </button>
                <div className="p-2.5 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-1">
                    <span className="font-semibold text-foreground">{chk.questionLabel}</span>
                    <div className="flex flex-wrap gap-1">
                      {chk.flags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full bg-rose-100 px-1.5 py-0.5 font-mono text-[10px] font-bold text-rose-900 dark:bg-rose-900/50 dark:text-rose-200"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                  <p className={`mt-1 leading-snug ${MUTED}`}>{chk.reason}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      {zoomedPhoto && zoomedPhoto.thumbnailDataUrl && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Flagged webcam snapshot"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
          onClick={() => setZoomedPhotoId(null)}
        >
          <div
            className="w-full max-w-xl overflow-hidden rounded-[14px] border border-border bg-card shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
              <div className="text-sm">
                <span className="font-mono font-bold text-foreground/75">
                  {formatElapsed(zoomedPhoto.atMs)}
                </span>{" "}
                <span className="font-semibold text-foreground">{zoomedPhoto.questionLabel}</span>
              </div>
              <button
                type="button"
                onClick={() => setZoomedPhotoId(null)}
                aria-label="Close preview"
                className="rounded-[8px] border border-border p-1 text-foreground/75 hover:border-foreground/50 hover:text-foreground"
              >
                <X className="h-4 w-4" aria-hidden />
              </button>
            </div>
            <img
              src={zoomedPhoto.thumbnailDataUrl}
              alt={`Flagged snapshot at ${formatElapsed(zoomedPhoto.atMs)}`}
              className="w-full bg-black object-contain"
            />
            <div className="space-y-1.5 px-4 py-3 text-xs">
              <div className="flex flex-wrap gap-1.5">
                {zoomedPhoto.flags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-rose-100 px-2 py-0.5 font-mono text-[11px] font-bold text-rose-900 dark:bg-rose-900/50 dark:text-rose-200"
                  >
                    {tag}
                  </span>
                ))}
              </div>
              <p className="text-foreground/85">{zoomedPhoto.reason}</p>
            </div>
          </div>
        </div>
      )}

      {/* Expandable event timeline, camera log & per-question timing */}
      <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-border/70 pt-3 text-xs font-semibold">
        {report.cameraChecks.length > 0 && (
          <button
            type="button"
            onClick={() => setShowCameraLog((v) => !v)}
            className="inline-flex items-center gap-1 text-foreground hover:underline"
          >
            {showCameraLog ? (
              <ChevronDown className="h-3.5 w-3.5" aria-hidden />
            ) : (
              <ChevronRight className="h-3.5 w-3.5" aria-hidden />
            )}
            Camera check log ({report.cameraChecks.length})
          </button>
        )}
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

      {showCameraLog && report.cameraChecks.length > 0 && (
        <div className="mt-3 rounded-[10px] border border-border bg-card p-3 text-xs">
          <p className={`mb-2 text-[11px] ${MUTED}`}>
            Processed 100% locally in your browser — no images were ever uploaded or saved.
          </p>
          <ol className="max-h-56 space-y-1.5 overflow-y-auto">
            {report.cameraChecks.map((chk) => (
              <li key={chk.id} className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                <span className="font-mono font-bold tabular-nums text-foreground/70">
                  {formatElapsed(chk.atMs)}
                </span>
                <span className="font-semibold text-foreground">{chk.questionLabel}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase ${
                    chk.status === "flagged"
                      ? "bg-rose-100 text-rose-900 dark:bg-rose-900/50 dark:text-rose-200"
                      : chk.status === "error"
                        ? "bg-amber-100 text-amber-900 dark:bg-amber-900/50 dark:text-amber-200"
                        : "bg-emerald-100 text-emerald-900 dark:bg-emerald-900/50 dark:text-emerald-200"
                  }`}
                >
                  {chk.status === "flagged" ? "Flagged" : chk.status === "error" ? "Error" : "OK"}
                </span>
                <span className="text-foreground/85">{chk.reason}</span>
              </li>
            ))}
          </ol>
        </div>
      )}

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
        suspicious timing patterns. Anything outside the webcam&apos;s view (a second screen, a phone
        below the desk, someone off to the side) stays hidden from the browser, so pair high-stakes
        results with a 3–5 minute live verification check.
      </p>
    </div>
  );
}
