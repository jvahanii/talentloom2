/* Phone-use watch for the local webcam check: turns frequent, cheap scans of the
 * camera frame into episodes ("a phone was in view for about 12 s", "looked down
 * for about 10 s"). One sighting is not enough: a phone must be seen in two of
 * three scans in a row, which keeps a stray false detection out of the report.
 * The scans slow down when the computer is busy (nextScanInterval), so the rules
 * count time, not scans, wherever a length matters.
 * Pure functions, so the rules can be tested without a camera. */

/** How often the camera frame is scanned for a phone while the webcam check is on… */
export const PHONE_SCAN_MS = 2_000;
/** …and the longest interval it slows down to when the computer is busy. */
export const PHONE_SCAN_MAX_MS = 6_000;
/** The scans may take at most this share of the time (5 %: a 100 ms scan, every 2 s). */
const SCAN_BUDGET = 0.05;
/** A scan timer firing this late means the browser was busy with something else. */
const LATE_MS = 400;

/** A phone counts from this detector score (the same as the periodic check). */
export const PHONE_MIN_SCORE = 0.45;
/** A phone episode starts when the phone is seen in this many of the last PHONE_WINDOW scans. */
const PHONE_HITS_TO_START = 2;
const PHONE_WINDOW = 3;
/** …and ends after this many scans in a row without it. */
const PHONE_MISSES_TO_END = 3;
/** Looking down counts once the head stays pitched down this long, over at least two scans. */
const DOWN_MIN_MS = 8_000;
const DOWN_MIN_SCANS = 2;
/** …and ends after this many scans in a row with the head up again. */
const DOWN_MISSES_TO_END = 2;

export interface PhoneScan {
  /** Milliseconds since the test started. */
  atMs: number;
  /** The best phone detection in the frame, or null when none. */
  phoneScore: number | null;
  faceCount: number;
  /** One face, pitched sharply down (as at a phone in the lap). */
  headDown: boolean;
  /** The scan interval in use: each scan stands for this much time. */
  intervalMs: number;
}

export type PhoneWatchEvent =
  | { kind: "phone-start"; atMs: number; score: number }
  | { kind: "phone-end"; startMs: number; durationMs: number }
  | { kind: "down-start"; atMs: number; durationMs: number }
  | { kind: "down-end"; startMs: number; durationMs: number };

export interface PhoneWatchState {
  /** The last PHONE_WINDOW scans: when, and the phone score if one was seen. */
  recent: { atMs: number; score: number | null }[];
  /** Start of the phone episode in progress, or null. */
  phoneSince: number | null;
  phoneLastSeen: number;
  /** The scan interval when the phone was last seen, for the episode's length. */
  phoneLastInterval: number;
  phoneMisses: number;
  /** Consecutive head-down scans before an episode starts, and when the run began. */
  downRun: number;
  downRunStart: number;
  /** Start of the looking-down episode in progress, or null. */
  downSince: number | null;
  downLastSeen: number;
  downLastInterval: number;
  downMisses: number;
}

export function newPhoneWatch(): PhoneWatchState {
  return {
    recent: [],
    phoneSince: null,
    phoneLastSeen: 0,
    phoneLastInterval: PHONE_SCAN_MS,
    phoneMisses: 0,
    downRun: 0,
    downRunStart: 0,
    downSince: null,
    downLastSeen: 0,
    downLastInterval: PHONE_SCAN_MS,
    downMisses: 0,
  };
}

/** A scan stands for the time up to the next one, so an episode lasts at least one interval. */
function episodeLength(startMs: number, lastSeenMs: number, intervalMs: number): number {
  return lastSeenMs - startMs + intervalMs;
}

/** Adds one scan; returns the new state and any episode that started or ended. */
export function stepPhoneWatch(
  prev: PhoneWatchState,
  scan: PhoneScan,
): { state: PhoneWatchState; events: PhoneWatchEvent[] } {
  const s: PhoneWatchState = { ...prev };
  const events: PhoneWatchEvent[] = [];

  // Phone in view
  const score =
    scan.phoneScore !== null && scan.phoneScore >= PHONE_MIN_SCORE ? scan.phoneScore : null;
  s.recent = [...prev.recent, { atMs: scan.atMs, score }].slice(-PHONE_WINDOW);
  if (s.phoneSince === null) {
    const hits = s.recent.filter((r) => r.score !== null);
    if (hits.length >= PHONE_HITS_TO_START) {
      s.phoneSince = hits[0].atMs;
      s.phoneLastSeen = scan.atMs;
      s.phoneLastInterval = scan.intervalMs;
      s.phoneMisses = 0;
      events.push({
        kind: "phone-start",
        atMs: s.phoneSince,
        score: Math.max(...hits.map((h) => h.score ?? 0)),
      });
    }
  } else if (score !== null) {
    s.phoneLastSeen = scan.atMs;
    s.phoneLastInterval = scan.intervalMs;
    s.phoneMisses = 0;
  } else {
    s.phoneMisses = prev.phoneMisses + 1;
    if (s.phoneMisses >= PHONE_MISSES_TO_END) {
      events.push({
        kind: "phone-end",
        startMs: s.phoneSince,
        durationMs: episodeLength(s.phoneSince, s.phoneLastSeen, s.phoneLastInterval),
      });
      s.phoneSince = null;
      s.phoneMisses = 0;
      s.recent = [];
    }
  }

  // Looking down. With no face found the head may be bent too far to see: that
  // keeps an episode going, but doesn't start one.
  const down = scan.faceCount === 1 && scan.headDown;
  if (s.downSince === null) {
    if (down) {
      s.downRunStart = prev.downRun === 0 ? scan.atMs : prev.downRunStart;
      s.downRun = prev.downRun + 1;
      const soFar = episodeLength(s.downRunStart, scan.atMs, scan.intervalMs);
      if (s.downRun >= DOWN_MIN_SCANS && soFar >= DOWN_MIN_MS) {
        s.downSince = s.downRunStart;
        s.downLastSeen = scan.atMs;
        s.downLastInterval = scan.intervalMs;
        s.downMisses = 0;
        s.downRun = 0;
        events.push({ kind: "down-start", atMs: s.downSince, durationMs: soFar });
      }
    } else {
      s.downRun = 0;
    }
  } else if (down || scan.faceCount === 0) {
    s.downLastSeen = scan.atMs;
    s.downLastInterval = scan.intervalMs;
    s.downMisses = 0;
  } else {
    s.downMisses = prev.downMisses + 1;
    if (s.downMisses >= DOWN_MISSES_TO_END) {
      events.push({
        kind: "down-end",
        startMs: s.downSince,
        durationMs: episodeLength(s.downSince, s.downLastSeen, s.downLastInterval),
      });
      s.downSince = null;
      s.downMisses = 0;
    }
  }

  return { state: s, events };
}

/** Closes the episodes still in progress when the test ends. */
export function endPhoneWatch(state: PhoneWatchState): PhoneWatchEvent[] {
  const events: PhoneWatchEvent[] = [];
  if (state.phoneSince !== null) {
    events.push({
      kind: "phone-end",
      startMs: state.phoneSince,
      durationMs: episodeLength(state.phoneSince, state.phoneLastSeen, state.phoneLastInterval),
    });
  }
  if (state.downSince !== null) {
    events.push({
      kind: "down-end",
      startMs: state.downSince,
      durationMs: episodeLength(state.downSince, state.downLastSeen, state.downLastInterval),
    });
  }
  return events;
}

/**
 * The interval before the next scan, so the watch never makes the test sluggish:
 * the scans take at most SCAN_BUDGET of the time (a slow computer scans less
 * often), and a timer that fired late (the browser was busy) slows them down
 * further. When the load eases, the interval comes back towards PHONE_SCAN_MS
 * a step at a time.
 *
 * @param current the interval just used
 * @param avgScanMs how long a scan takes, averaged over the last ones
 * @param lateMs how late the timer of the scan just made fired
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
  return Math.round(Math.min(PHONE_SCAN_MAX_MS, Math.max(PHONE_SCAN_MS, byCost, next)));
}
