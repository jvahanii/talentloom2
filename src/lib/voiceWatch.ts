/* The microphone watch of the anti-cheat mode: it listens for talking, and for
 * more than one voice, entirely on the device. No sound is kept or sent: each
 * short frame of sound becomes two numbers, how loud it is and its pitch, and
 * only those are used.
 *
 * Talking is found by its pitch: voiced speech has a clear fundamental
 * frequency between about 70 and 400 Hz, which noise, typing and music mostly
 * don't. Stretches of talking become segments, each with its median pitch.
 * One person's segments stay within a few semitones of each other; another
 * person's voice usually sits clearly higher or lower. When, within a minute,
 * there are segments in two pitch groups far enough apart and each with enough
 * talking, the watch reports several voices.
 *
 * It cannot tell apart two people whose voices are close in pitch, nor a
 * voice from a video or the radio from a person in the room: the report says
 * so, and leaves the judgement to the reviewer.
 * Pure functions, so the rules can be tested with made-up sound. */

/** How often a frame of sound is looked at. */
export const FRAME_MS = 50;
/** Pitch range of the human speaking voice. */
const MIN_F0 = 70;
const MAX_F0 = 400;
/** YIN's threshold: lower means only clearly pitched frames count as voiced. */
const YIN_THRESHOLD = 0.15;
/** A frame counts as voiced only this much above the background level… */
const ABOVE_FLOOR = 3;
/** …and above this level whatever the background. */
const MIN_RMS = 0.006;

/** Voiced frames this close together belong to the same segment. */
const JOIN_GAP_MS = 250;
/** Shorter bursts are left out: a cough, a click, a word half heard. */
const MIN_SEGMENT_MS = 300;
/** Segments are compared within this window. */
export const WINDOW_MS = 60_000;
/** Pitch groups this far apart (semitones) count as different voices. */
export const VOICE_GAP_ST = 4;
/** Each voice must have this much talking in the window, in at least two segments. */
const MIN_VOICE_MS = 1_200;
const MIN_VOICE_SEGMENTS = 2;
/** An episode of several voices ends after this long without them. */
const QUIET_TO_END_MS = 30_000;

export interface VoiceFrame {
  /** Root-mean-square level of the frame, 0–1. */
  rms: number;
  /** Fundamental frequency in Hz when the frame is voiced, else null. */
  f0: number | null;
}

/* ---------- One frame ---------- */

/**
 * The pitch of a frame by YIN (de Cheveigné & Kawahara 2002), or null when it
 * has no clear pitch in the speaking range. `samples` is mono, −1…1.
 */
export function pitchOf(samples: Float32Array, sampleRate: number): number | null {
  // Halve the rate first: speech pitch needs no more, and it is four times less work.
  const half = new Float32Array(Math.floor(samples.length / 2));
  for (let i = 0; i < half.length; i++) half[i] = (samples[2 * i] + samples[2 * i + 1]) / 2;
  const rate = sampleRate / 2;
  const tauMin = Math.max(2, Math.floor(rate / MAX_F0));
  const tauMax = Math.min(Math.floor(rate / MIN_F0), Math.floor(half.length / 2));
  const width = half.length - tauMax;
  if (tauMax <= tauMin || width < tauMax) return null;

  const d = new Float32Array(tauMax + 1);
  for (let tau = 1; tau <= tauMax; tau++) {
    let sum = 0;
    for (let j = 0; j < width; j++) {
      const diff = half[j] - half[j + tau];
      sum += diff * diff;
    }
    d[tau] = sum;
  }
  // Cumulative mean normalised difference.
  const cmnd = new Float32Array(tauMax + 1);
  cmnd[0] = 1;
  let running = 0;
  for (let tau = 1; tau <= tauMax; tau++) {
    running += d[tau];
    cmnd[tau] = running > 0 ? (d[tau] * tau) / running : 1;
  }
  let tau = -1;
  for (let t = tauMin; t <= tauMax; t++) {
    if (cmnd[t] < YIN_THRESHOLD) {
      while (t + 1 <= tauMax && cmnd[t + 1] < cmnd[t]) t++;
      tau = t;
      break;
    }
  }
  if (tau < 0) return null;
  // Parabolic interpolation around the minimum for a finer pitch.
  const a = cmnd[tau - 1] ?? cmnd[tau];
  const b = cmnd[tau];
  const c = cmnd[tau + 1] ?? cmnd[tau];
  const denom = a - 2 * b + c;
  const shift = denom !== 0 ? (a - c) / (2 * denom) : 0;
  const f0 = rate / (tau + Math.max(-1, Math.min(1, shift)));
  return f0 >= MIN_F0 && f0 <= MAX_F0 ? f0 : null;
}

export function rmsOf(samples: Float32Array): number {
  let sum = 0;
  for (let i = 0; i < samples.length; i++) sum += samples[i] * samples[i];
  return Math.sqrt(sum / Math.max(1, samples.length));
}

/**
 * A frame of sound as the watch needs it. The pitch is looked for only when the
 * frame is loud enough to count, which keeps the work small while it is quiet.
 */
export function hearFrame(
  state: VoiceState,
  samples: Float32Array,
  sampleRate: number,
): VoiceFrame {
  const rms = rmsOf(samples);
  const loud = rms >= MIN_RMS && rms >= state.floor * ABOVE_FLOOR;
  return { rms, f0: loud ? pitchOf(samples, sampleRate) : null };
}

/* ---------- Segments and voices ---------- */

export interface Segment {
  startMs: number;
  endMs: number;
  /** Time with voiced frames in it. */
  voicedMs: number;
  /** Median pitch in semitones above 55 Hz. */
  pitchSt: number;
}

export const toSemitones = (hz: number) => 12 * Math.log2(hz / 55);
export const toHz = (st: number) => 55 * 2 ** (st / 12);

export interface Voice {
  /** Median pitch of the voice in Hz. */
  hz: number;
  talkMs: number;
  segments: number;
}

/**
 * The voices among the segments: groups of segments whose pitches lie close
 * together, split wherever two neighbouring pitches are VOICE_GAP_ST apart.
 * Only groups with enough talking count.
 */
export function voicesIn(segments: Segment[]): Voice[] {
  const sorted = [...segments].sort((a, b) => a.pitchSt - b.pitchSt);
  const groups: Segment[][] = [];
  for (const s of sorted) {
    const last = groups[groups.length - 1];
    if (last && s.pitchSt - last[last.length - 1].pitchSt < VOICE_GAP_ST) last.push(s);
    else groups.push([s]);
  }
  return groups
    .map((g) => {
      const pitches = g.map((s) => s.pitchSt).sort((a, b) => a - b);
      return {
        hz: toHz(pitches[Math.floor(pitches.length / 2)]),
        talkMs: g.reduce((sum, s) => sum + s.voicedMs, 0),
        segments: g.length,
      };
    })
    .filter((v) => v.talkMs >= MIN_VOICE_MS && v.segments >= MIN_VOICE_SEGMENTS);
}

export type VoiceEvent =
  | { kind: "start"; atMs: number; voices: Voice[] }
  | { kind: "end"; startMs: number; durationMs: number };

export interface VoiceState {
  /** Background level, followed slowly while nobody talks. */
  floor: number;
  /** The segment being heard, if any. */
  open: { startMs: number; lastVoicedMs: number; voicedMs: number; pitches: number[] } | null;
  /** Finished segments within the window. */
  recent: Segment[];
  /** Start of the episode of several voices in progress, or null. */
  since: number | null;
  lastSeveralMs: number;
  /** All talking heard during the test. */
  talkMs: number;
}

export function newVoiceWatch(): VoiceState {
  return { floor: 0.01, open: null, recent: [], since: null, lastSeveralMs: 0, talkMs: 0 };
}

function median(xs: number[]): number {
  const s = [...xs].sort((a, b) => a - b);
  return s[Math.floor(s.length / 2)];
}

/** A segment has ended: keep it, and see whether it brings several voices. */
function closeSegment(
  state: VoiceState,
  atMs: number,
): { state: VoiceState; event: VoiceEvent | null } {
  const o = state.open!;
  const s: VoiceState = { ...state, open: null };
  if (o.voicedMs < MIN_SEGMENT_MS) return { state: s, event: null };
  const seg: Segment = {
    startMs: o.startMs,
    endMs: o.lastVoicedMs + FRAME_MS,
    voicedMs: o.voicedMs,
    pitchSt: median(o.pitches),
  };
  s.talkMs += seg.voicedMs;
  s.recent = [...state.recent.filter((r) => r.endMs >= atMs - WINDOW_MS), seg];
  const voices = voicesIn(s.recent);
  if (voices.length < 2) return { state: s, event: null };
  s.lastSeveralMs = atMs;
  if (s.since !== null) return { state: s, event: null };
  const startMs = Math.min(...s.recent.map((r) => r.startMs));
  s.since = startMs;
  return { state: s, event: { kind: "start", atMs: startMs, voices } };
}

/** One frame of sound, `atMs` after the test started. */
export function stepVoice(
  state: VoiceState,
  frame: VoiceFrame,
  atMs: number,
): { state: VoiceState; events: VoiceEvent[] } {
  let s = state;
  const events: VoiceEvent[] = [];
  const voiced = frame.f0 !== null && frame.rms >= MIN_RMS && frame.rms >= s.floor * ABOVE_FLOOR;

  if (!voiced) {
    // The background level follows quiet frames: quickly down, slowly up.
    const rate = frame.rms < s.floor ? 0.2 : 0.02;
    s = { ...s, floor: Math.max(0.0005, s.floor + (frame.rms - s.floor) * rate) };
  }

  if (voiced) {
    const o = s.open;
    s = {
      ...s,
      open: o
        ? {
            ...o,
            lastVoicedMs: atMs,
            voicedMs: o.voicedMs + FRAME_MS,
            pitches: [...o.pitches, toSemitones(frame.f0!)],
          }
        : {
            startMs: atMs,
            lastVoicedMs: atMs,
            voicedMs: FRAME_MS,
            pitches: [toSemitones(frame.f0!)],
          },
    };
  } else if (s.open && atMs - s.open.lastVoicedMs > JOIN_GAP_MS) {
    const r = closeSegment(s, atMs);
    s = r.state;
    if (r.event) events.push(r.event);
  }

  if (s.since !== null && atMs - s.lastSeveralMs > QUIET_TO_END_MS) {
    events.push({ kind: "end", startMs: s.since, durationMs: s.lastSeveralMs - s.since });
    // Start afresh: the old segments have had their say.
    s = { ...s, since: null, recent: [] };
  }
  return { state: s, events };
}

/** One episode of several voices, as the report keeps it. */
export interface VoiceEpisode {
  /** Milliseconds since the test started. */
  atMs: number;
  durationMs: number;
  /** How many voices, and the pitch of each in Hz. */
  voices: number;
  pitchesHz: number[];
  questionIndex: number;
  questionLabel: string;
}

export interface VoiceSummary {
  enabled: boolean;
  permissionGranted: boolean;
  /** All talking heard during the test (ms). */
  talkMs: number;
  episodes: VoiceEpisode[];
}

/** The test is over: close what is open. */
export function endVoiceWatch(
  state: VoiceState,
  atMs: number,
): { state: VoiceState; events: VoiceEvent[] } {
  let s = state;
  const events: VoiceEvent[] = [];
  if (s.open) {
    const r = closeSegment(s, atMs);
    s = r.state;
    if (r.event) events.push(r.event);
  }
  if (s.since !== null) {
    events.push({
      kind: "end",
      startMs: s.since,
      durationMs: Math.max(s.lastSeveralMs, atMs) - s.since,
    });
    s = { ...s, since: null };
  }
  return { state: s, events };
}
