import { describe, test } from "node:test";
import { deepStrictEqual, strictEqual } from "node:assert";
import {
  SCAN_MAX_MS,
  SCAN_MS,
  addToPace,
  endWatch,
  newWatch,
  nextScanInterval,
  stepWatch,
  type WatchEvent,
  type WatchScan,
} from "./cameraWatch";

/** Runs checks intervalMs apart (2 s by default); each entry is what that check found. */
function run(
  frames: (Pick<WatchScan, "seen"> & Partial<Pick<WatchScan, "maybe">>)[],
  intervalMs = SCAN_MS,
): { events: WatchEvent[]; open: WatchEvent[] } {
  let state = newWatch();
  const events: WatchEvent[] = [];
  frames.forEach((f, i) => {
    const step = stepWatch(state, { atMs: i * intervalMs, intervalMs, ...f });
    state = step.state;
    events.push(...step.events);
  });
  return { events, open: endWatch(state) };
}

const none = { seen: {} };
const phone = (score: number) => ({ seen: { phone: score } });
const down = { seen: { down: true as const } };

describe("camera watch: phone", () => {
  test("one stray sighting is not reported", () => {
    const { events, open } = run([none, phone(0.8), none, none, none, none]);
    deepStrictEqual(events, []);
    deepStrictEqual(open, []);
  });

  test("two sightings in three checks start an episode at the first sighting", () => {
    const { events } = run([none, phone(0.6), none, phone(0.7)]);
    deepStrictEqual(events, [
      { kind: "start", what: "phone", atMs: 2_000, durationMs: 6_000, value: 0.7 },
    ]);
  });

  test("the episode ends after three checks without a phone, with its length", () => {
    const { events, open } = run([
      phone(0.6), // 0 s
      phone(0.6), // 2 s: starts
      phone(0.6),
      none, // a missed frame doesn't end it
      phone(0.5), // 8 s: last seen
      none,
      none,
      none, // third miss in a row ends it
    ]);
    deepStrictEqual(events, [
      { kind: "start", what: "phone", atMs: 0, durationMs: 4_000, value: 0.6 },
      { kind: "end", what: "phone", startMs: 0, durationMs: 10_000 },
    ]);
    deepStrictEqual(open, []);
  });

  test("a phone still in view when the test ends is closed then", () => {
    const { events, open } = run([phone(0.9), phone(0.9), phone(0.9)]);
    strictEqual(events.length, 1);
    deepStrictEqual(open, [{ kind: "end", what: "phone", startMs: 0, durationMs: 6_000 }]);
  });

  test("a second phone after the first ended is a new episode", () => {
    const { events } = run([phone(0.6), phone(0.6), none, none, none, phone(0.6), phone(0.6)]);
    deepStrictEqual(
      events.map((e) => e.kind),
      ["start", "end", "start"],
    );
  });

  test("with slower checks, an episode's length counts their interval", () => {
    const { open } = run([phone(0.9), phone(0.9)], 6_000);
    deepStrictEqual(open, [{ kind: "end", what: "phone", startMs: 0, durationMs: 12_000 }]);
  });
});

describe("camera watch: looking down", () => {
  test("a short glance down is not reported", () => {
    deepStrictEqual(run([down, down, down, none, none]).events, []);
  });

  test("about 8 s starts an episode from the first such check", () => {
    const { events, open } = run([
      none,
      down, // 2 s
      down,
      down,
      down, // 8 s: 8 s reached
      { seen: {}, maybe: { down: true } }, // face lost while bent down: still going
      down, // 12 s: last seen
      none,
      none, // two checks with the head up end it
    ]);
    deepStrictEqual(events, [
      { kind: "start", what: "down", atMs: 2_000, durationMs: 8_000 },
      { kind: "end", what: "down", startMs: 2_000, durationMs: 12_000 },
    ]);
    deepStrictEqual(open, []);
  });

  test("a check that can't tell doesn't start one", () => {
    const maybe = { seen: {}, maybe: { down: true } };
    deepStrictEqual(run([maybe, maybe, maybe, maybe, maybe]).events, []);
  });

  test("with slower checks it still needs about 8 s, over at least two checks", () => {
    deepStrictEqual(run([down, none, none], 6_000).events, []);
    deepStrictEqual(run([down, down], 6_000).events, [
      { kind: "start", what: "down", atMs: 0, durationMs: 12_000 },
    ]);
  });
});

describe("camera watch: other findings", () => {
  test("leaving the frame for a moment is not reported, a few seconds is", () => {
    const nobody = { seen: { nobody: true as const } };
    deepStrictEqual(run([nobody, none, none]).events, []);
    deepStrictEqual(run([nobody, nobody, none, none]).events, [
      { kind: "start", what: "nobody", atMs: 0, durationMs: 4_000 },
      { kind: "end", what: "nobody", startMs: 0, durationMs: 4_000 },
    ]);
  });

  test("a second person seen twice is reported with the most people seen", () => {
    const { events } = run([{ seen: { people: 2 } }, none, { seen: { people: 3 } }]);
    deepStrictEqual(events, [
      { kind: "start", what: "people", atMs: 0, durationMs: 6_000, value: 3 },
    ]);
  });

  test("different findings run side by side", () => {
    const { events } = run([
      { seen: { phone: 0.8, sideways: true } },
      { seen: { phone: 0.8, sideways: true } },
    ]);
    deepStrictEqual(
      events.map((e) => `${e.kind} ${e.what}`),
      ["start phone", "start sideways"],
    );
  });

  test("a covered lens is reported from two checks in a row", () => {
    const covered = { seen: { covered: true as const } };
    deepStrictEqual(run([covered, none, covered]).events, []);
    deepStrictEqual(
      run([covered, covered]).events.map((e) => e.what),
      ["covered"],
    );
  });

  test("no new picture is reported from two checks in a row (three alike frames)", () => {
    const frozen = { seen: { frozen: true as const } };
    deepStrictEqual(run([frozen, none]).events, []);
    const { events } = run([frozen, frozen, frozen, none, none]);
    deepStrictEqual(
      events.map((e) => `${e.kind} ${e.what}`),
      ["start frozen", "end frozen"],
    );
  });
});

describe("check interval", () => {
  test("a fast computer checks every 2 s", () => {
    strictEqual(nextScanInterval({ current: SCAN_MS, avgScanMs: 40, lateMs: 5 }), 2_000);
  });

  test("slow checks are spread out to take at most 5 % of the time", () => {
    strictEqual(nextScanInterval({ current: SCAN_MS, avgScanMs: 200, lateMs: 5 }), 4_000);
  });

  test("never less often than every 6 s", () => {
    strictEqual(nextScanInterval({ current: 4_000, avgScanMs: 900, lateMs: 5 }), SCAN_MAX_MS);
    strictEqual(nextScanInterval({ current: 5_000, avgScanMs: 40, lateMs: 3_000 }), SCAN_MAX_MS);
  });

  test("a late timer (a busy browser) slows the checks down", () => {
    strictEqual(nextScanInterval({ current: 2_000, avgScanMs: 40, lateMs: 800 }), 3_000);
  });

  test("when the load eases, the interval comes back a step at a time", () => {
    let interval = SCAN_MAX_MS;
    const seen: number[] = [];
    while (interval > SCAN_MS) {
      interval = nextScanInterval({ current: interval, avgScanMs: 40, lateMs: 5 });
      seen.push(interval);
    }
    deepStrictEqual(seen, [5_100, 4_335, 3_685, 3_132, 2_662, 2_263, 2_000]);
  });

  test("the pace keeps the longest interval and the time spent slowed down", () => {
    let pace = { longestMs: 0, slowedMs: 0 };
    for (const ms of [2_000, 2_100, 3_000, 6_000, 4_000, 2_000]) pace = addToPace(pace, ms);
    deepStrictEqual(pace, { longestMs: 6_000, slowedMs: 13_000 });
  });
});
