/* The webcam watch of the anti-cheat mode: a frame is checked about every 2 s,
 * and what the checks find is turned into episodes ("a phone was in view for
 * about 12 s", "nobody in front of the camera for about 6 s"). One frame is not
 * enough: each finding has to hold for a few checks, which keeps stray false
 * detections and natural glances out of the report.
 * The checks slow down when the computer is busy (nextScanInterval), so the
 * rules count time, not checks, wherever a length matters.
 * Pure functions, so the rules can be tested without a camera. */

/** How often a camera frame is checked… */
export const SCAN_MS = 2_000;
/** …and the longest interval the checks slow down to when the computer is busy. */
export const SCAN_MAX_MS = 6_000;
/** The checks may take at most this share of the time (5 %: a 100 ms check, every 2 s). */
const SCAN_BUDGET = 0.05;
/** A timer firing this late means the browser was busy with something else. */
const LATE_MS = 400;

/** A phone counts from this detector score. */
export const PHONE_MIN_SCORE = 0.45;

/** What the watch looks for. */
export type WatchKind = "phone" | "people" | "covered" | "frozen" | "nobody" | "sideways" | "down";
export const WATCH_KINDS: readonly WatchKind[] = [
  "phone",
  "people",
  "covered",
  "frozen",
  "nobody",
  "sideways",
  "down",
];

/**
 * When an episode starts: seen in `hits` of the last `window` checks, or in a row
 * for at least `minScans` checks and `minMs`. It ends after `missesToEnd` checks
 * in a row without it.
 */
type Rule =
  | { mode: "of"; hits: number; window: number; missesToEnd: number }
  | { mode: "run"; minScans: number; minMs: number; missesToEnd: number };

const RULES: Record<WatchKind, Rule> = {
  // A phone or a second person, even briefly, matters; one frame alone may be a false hit.
  phone: { mode: "of", hits: 2, window: 3, missesToEnd: 3 },
  people: { mode: "of", hits: 2, window: 3, missesToEnd: 2 },
  covered: { mode: "run", minScans: 2, minMs: 0, missesToEnd: 2 },
  // No new picture: the camera's shutter or switch turned the picture off, or it froze.
  // Seen when a frame is exactly the last one, so two in a row are three alike frames.
  frozen: { mode: "run", minScans: 2, minMs: 0, missesToEnd: 2 },
  // Leaving the frame or turning away for a moment is natural; a few seconds is not.
  nobody: { mode: "run", minScans: 2, minMs: 4_000, missesToEnd: 2 },
  sideways: { mode: "run", minScans: 2, minMs: 4_000, missesToEnd: 2 },
  // Looking down at the keyboard or notes is common: only a long look counts.
  down: { mode: "run", minScans: 2, minMs: 8_000, missesToEnd: 2 },
};

export interface WatchScan {
  /** Milliseconds since the test started. */
  atMs: number;
  /** The check interval in use: each check stands for this much time. */
  intervalMs: number;
  /** What this check found, with a value where it has one (phone score, number of people). */
  seen: Partial<Record<WatchKind, number | true>>;
  /**
   * Findings this check can't see but that may still be going on: an episode in
   * progress continues, but none starts (a head bent down too far to find a face).
   */
  maybe?: Partial<Record<WatchKind, boolean>>;
}

export type WatchEvent =
  | { kind: "start"; what: WatchKind; atMs: number; durationMs: number; value?: number }
  | { kind: "end"; what: WatchKind; startMs: number; durationMs: number };

interface Track {
  /** The last checks, newest last: when, and the value if it was seen. */
  recent: { atMs: number; value: number | true | null }[];
  /** Start of the episode in progress, or null. */
  since: number | null;
  lastSeen: number;
  lastInterval: number;
  misses: number;
}

export type WatchState = Record<WatchKind, Track>;

function newTrack(): Track {
  return { recent: [], since: null, lastSeen: 0, lastInterval: SCAN_MS, misses: 0 };
}

export function newWatch(): WatchState {
  return Object.fromEntries(WATCH_KINDS.map((k) => [k, newTrack()])) as WatchState;
}

/** A check stands for the time up to the next one, so an episode lasts at least one interval. */
function lengthOf(startMs: number, lastSeenMs: number, intervalMs: number): number {
  return lastSeenMs - startMs + intervalMs;
}

function stepTrack(
  what: WatchKind,
  prev: Track,
  scan: WatchScan,
): { track: Track; event: WatchEvent | null } {
  const rule = RULES[what];
  const value = scan.seen[what] ?? null;
  const t: Track = { ...prev };

  if (t.since === null) {
    const keep = rule.mode === "of" ? rule.window : Number.POSITIVE_INFINITY;
    // A miss breaks a run; for "of" rules the window slides on.
    t.recent =
      rule.mode === "run" && value === null
        ? []
        : [...prev.recent, { atMs: scan.atMs, value }].slice(-keep);
    const hits = t.recent.filter((r) => r.value !== null);
    const startMs = hits[0]?.atMs ?? scan.atMs;
    const soFar = lengthOf(startMs, scan.atMs, scan.intervalMs);
    const starts =
      rule.mode === "of"
        ? hits.length >= rule.hits
        : hits.length >= rule.minScans && soFar >= rule.minMs;
    if (!starts) return { track: t, event: null };
    const values = hits.map((h) => h.value).filter((v): v is number => typeof v === "number");
    t.since = startMs;
    t.lastSeen = scan.atMs;
    t.lastInterval = scan.intervalMs;
    t.misses = 0;
    t.recent = [];
    return {
      track: t,
      event: {
        kind: "start",
        what,
        atMs: startMs,
        durationMs: soFar,
        ...(values.length > 0 ? { value: Math.max(...values) } : {}),
      },
    };
  }

  if (value !== null || scan.maybe?.[what]) {
    if (value !== null) {
      t.lastSeen = scan.atMs;
      t.lastInterval = scan.intervalMs;
    }
    t.misses = 0;
    return { track: t, event: null };
  }

  t.misses = prev.misses + 1;
  if (t.misses < rule.missesToEnd) return { track: t, event: null };
  const event: WatchEvent = {
    kind: "end",
    what,
    startMs: t.since,
    durationMs: lengthOf(t.since, t.lastSeen, t.lastInterval),
  };
  return { track: newTrack(), event };
}

/** Adds one check; returns the new state and the episodes that started or ended. */
export function stepWatch(
  prev: WatchState,
  scan: WatchScan,
): { state: WatchState; events: WatchEvent[] } {
  const state = { ...prev };
  const events: WatchEvent[] = [];
  for (const what of WATCH_KINDS) {
    const { track, event } = stepTrack(what, prev[what], scan);
    state[what] = track;
    if (event) events.push(event);
  }
  return { state, events };
}

/** Whether an episode of this kind is in progress. */
export function inEpisode(state: WatchState, what: WatchKind): boolean {
  return state[what].since !== null;
}

/** Closes the episodes still in progress when the test ends. */
export function endWatch(state: WatchState): WatchEvent[] {
  return WATCH_KINDS.flatMap((what): WatchEvent[] => {
    const t = state[what];
    return t.since === null
      ? []
      : [
          {
            kind: "end",
            what,
            startMs: t.since,
            durationMs: lengthOf(t.since, t.lastSeen, t.lastInterval),
          },
        ];
  });
}

/**
 * The interval before the next check, so the watch never makes the test sluggish:
 * the checks take at most SCAN_BUDGET of the time (a slow computer checks less
 * often), and a timer that fired late (the browser was busy) slows them down
 * further. When the load eases, the interval comes back towards SCAN_MS a step
 * at a time.
 *
 * @param current the interval just used
 * @param avgScanMs how long a check takes, averaged over the last ones
 * @param lateMs how late the timer of the check just made fired
 */
export function nextScanInterval({
  current,
  avgScanMs,
  lateMs,
}: {
  current: number;
  avgScanMs: number;
  lateMs: number;
}): number {
  const byCost = avgScanMs / SCAN_BUDGET;
  const next = lateMs > LATE_MS ? current * 1.5 : Math.max(byCost, current * 0.85);
  return Math.round(Math.min(SCAN_MAX_MS, Math.max(SCAN_MS, byCost, next)));
}

/** How much the checks slowed down over a test, for the report. */
export interface ScanPace {
  /** The longest interval used between two checks (ms). */
  longestMs: number;
  /** Time spent with the checks slower than SCAN_MS (ms). */
  slowedMs: number;
}

/** The checks count as slowed down from this interval: a little jitter is normal. */
export const SLOWED_FROM_MS = Math.round(SCAN_MS * 1.25);

/** Adds one interval to the pace. */
export function addToPace(pace: ScanPace, intervalMs: number): ScanPace {
  return {
    longestMs: Math.max(pace.longestMs, intervalMs),
    slowedMs: pace.slowedMs + (intervalMs >= SLOWED_FROM_MS ? intervalMs : 0),
  };
}
