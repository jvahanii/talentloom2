import { test } from "node:test";
import { ok, strictEqual } from "node:assert";
import {
  FRAME_MS,
  endVoiceWatch,
  newVoiceWatch,
  pitchOf,
  rmsOf,
  stepVoice,
  toSemitones,
  voicesIn,
  type VoiceEvent,
} from "./voiceWatch";

const RATE = 48_000;
const N = 2048;

/** A frame of a voice-like sound: a pitch with falling harmonics and a little noise. */
function voiced(f0: number, t: number, level = 0.2): Float32Array {
  const out = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    const s = t + i / RATE;
    let v = 0;
    for (let h = 1; h <= 8; h++) v += Math.sin(2 * Math.PI * f0 * h * s) / h;
    out[i] = level * 0.5 * v + (Math.random() - 0.5) * 0.004;
  }
  return out;
}

function noise(level: number): Float32Array {
  const out = new Float32Array(N);
  for (let i = 0; i < N; i++) out[i] = (Math.random() - 0.5) * 2 * level;
  return out;
}

/** Plays a script of [pitch or null for silence, seconds] through the watch. */
function listen(script: [number | null, number][], noiseLevel = 0.002) {
  let state = newVoiceWatch();
  const events: VoiceEvent[] = [];
  let atMs = 0;
  for (const [f0, seconds] of script) {
    for (let k = 0; k < (seconds * 1000) / FRAME_MS; k++) {
      // A slow wobble in pitch, as in speech.
      const pitch = f0 === null ? null : f0 * (1 + 0.04 * Math.sin(atMs / 300));
      const samples = pitch === null ? noise(noiseLevel) : voiced(pitch, atMs / 1000);
      const r = stepVoice(state, { rms: rmsOf(samples), f0: pitchOf(samples, RATE) }, atMs);
      state = r.state;
      events.push(...r.events);
      atMs += FRAME_MS;
    }
  }
  const end = endVoiceWatch(state, atMs);
  return { state: end.state, events: [...events, ...end.events] };
}

test("pitchOf finds the pitch of a voice and none in noise", () => {
  for (const f0 of [85, 110, 160, 220, 320]) {
    const p = pitchOf(voiced(f0, 0), RATE);
    ok(p !== null && Math.abs(p - f0) / f0 < 0.02, `${f0} Hz heard as ${p}`);
  }
  strictEqual(pitchOf(noise(0.2), RATE), null);
  strictEqual(pitchOf(new Float32Array(N), RATE), null);
});

test("silence and noise are not talking", () => {
  const { state, events } = listen(
    [
      [null, 10],
      [null, 5],
    ],
    0.05,
  );
  strictEqual(state.talkMs, 0);
  strictEqual(events.length, 0);
});

test("one person talking is one voice, however their pitch moves", () => {
  const { state, events } = listen([
    [120, 2],
    [null, 0.6],
    [140, 1.5],
    [null, 0.8],
    [105, 2],
    [null, 0.5],
    [130, 1.8],
    [null, 2],
  ]);
  ok(state.talkMs > 6_000, `talk ${state.talkMs}`);
  strictEqual(events.filter((e) => e.kind === "start").length, 0);
});

test("two people taking turns are two voices", () => {
  const { events } = listen([
    [110, 1.6],
    [null, 0.6],
    [220, 1.6],
    [null, 0.6],
    [115, 1.4],
    [null, 0.5],
    [210, 1.5],
    [null, 1],
  ]);
  const starts = events.filter((e) => e.kind === "start");
  strictEqual(starts.length, 1);
  const s = starts[0] as Extract<VoiceEvent, { kind: "start" }>;
  strictEqual(s.voices.length, 2);
  const [low, high] = s.voices.map((v) => v.hz).sort((a, b) => a - b);
  ok(Math.abs(low - 112) < 10 && Math.abs(high - 215) < 15, `${low} / ${high}`);
  ok(events.some((e) => e.kind === "end"));
});

test("an episode of several voices ends after a quiet half minute, and can come again", () => {
  const turns: [number | null, number][] = [
    [110, 1.6],
    [null, 0.6],
    [220, 1.6],
    [null, 0.6],
    [115, 1.4],
    [null, 0.5],
    [210, 1.5],
  ];
  const { events } = listen([...turns, [null, 40], ...turns, [null, 1]]);
  strictEqual(events.filter((e) => e.kind === "start").length, 2);
  strictEqual(events.filter((e) => e.kind === "end").length, 2);
});

test("voicesIn needs enough talking from each voice", () => {
  const seg = (pitchHz: number, ms: number) => ({
    startMs: 0,
    endMs: ms,
    voicedMs: ms,
    pitchSt: toSemitones(pitchHz),
  });
  strictEqual(voicesIn([seg(110, 900), seg(115, 900), seg(220, 400)]).length, 1);
  strictEqual(voicesIn([seg(110, 900), seg(115, 900), seg(220, 700), seg(215, 700)]).length, 2);
  // 3 semitones apart is too close to tell from one person's range.
  strictEqual(voicesIn([seg(110, 900), seg(116, 900), seg(131, 900), seg(130, 900)]).length, 1);
});
