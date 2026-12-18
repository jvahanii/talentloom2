import { describe, test } from "node:test";
import { deepStrictEqual, strictEqual } from "node:assert";
import {
  PHONE_SCAN_MAX_MS,
  PHONE_SCAN_MS,
  endPhoneWatch,
  nextScanInterval,
  newPhoneWatch,
  stepPhoneWatch,
  type PhoneScan,
  type PhoneWatchEvent,
} from "./phoneWatch";

/** Runs scans intervalMs apart (2 s by default); each entry is the phone score (or null) and whether the head is down. */
function run(
  frames: { phone?: number | null; down?: boolean; faces?: number }[],
  intervalMs = PHONE_SCAN_MS,
): {
  events: PhoneWatchEvent[];
  open: PhoneWatchEvent[];
} {
  let state = newPhoneWatch();
  const events: PhoneWatchEvent[] = [];
  frames.forEach((f, i) => {
    const scan: PhoneScan = {
      atMs: i * intervalMs,
      phoneScore: f.phone ?? null,
      faceCount: f.faces ?? 1,
      headDown: f.down ?? false,
      intervalMs,
    };
    const step = stepPhoneWatch(state, scan);
    state = step.state;
    events.push(...step.events);
  });
  return { events, open: endPhoneWatch(state) };
}

describe("phone watch", () => {
  test("one stray sighting is not reported", () => {
    const { events, open } = run([{}, { phone: 0.8 }, {}, {}, {}, {}]);
    deepStrictEqual(events, []);
    deepStrictEqual(open, []);
  });

  test("a weak detection doesn't count", () => {
    const { events } = run([{ phone: 0.3 }, { phone: 0.4 }, { phone: 0.44 }]);
    deepStrictEqual(events, []);
  });

  test("two sightings in three scans start an episode at the first sighting", () => {
    const { events } = run([{}, { phone: 0.6 }, {}, { phone: 0.7 }]);
    deepStrictEqual(events, [{ kind: "phone-start", atMs: 2_000, score: 0.7 }]);
  });

  test("the episode ends after three scans without a phone, with its length", () => {
    const { events, open } = run([
      { phone: 0.6 }, // 0 s
      { phone: 0.6 }, // 2 s: starts
      { phone: 0.6 }, // 4 s
      {}, // a missed frame doesn't end it
      { phone: 0.5 }, // 8 s: last seen
      {},
      {},
      {}, // 14 s: third miss in a row ends it
    ]);
    deepStrictEqual(events, [
      { kind: "phone-start", atMs: 0, score: 0.6 },
      { kind: "phone-end", startMs: 0, durationMs: 10_000 },
    ]);
    deepStrictEqual(open, []);
  });

  test("a phone still in view when the test ends is closed then", () => {
    const { events, open } = run([{ phone: 0.9 }, { phone: 0.9 }, { phone: 0.9 }]);
    strictEqual(events.length, 1);
    deepStrictEqual(open, [{ kind: "phone-end", startMs: 0, durationMs: 6_000 }]);
  });

  test("a second phone after the first ended is a new episode", () => {
    const { events } = run([
      { phone: 0.6 },
      { phone: 0.6 },
      {},
      {},
      {},
      { phone: 0.6 },
      { phone: 0.6 },
    ]);
    deepStrictEqual(
      events.map((e) => e.kind),
      ["phone-start", "phone-end", "phone-start"],
    );
  });

  test("a short glance down is not reported", () => {
    const { events } = run([{ down: true }, { down: true }, { down: true }, {}, {}]);
    deepStrictEqual(events, []);
  });

  test("looking down for about 8 s starts an episode from the first such scan", () => {
    const { events, open } = run([
      {},
      { down: true }, // 2 s
      { down: true },
      { down: true },
      { down: true }, // 8 s: fourth in a row starts it
      { faces: 0 }, // face lost while bent down: still going
      { down: true }, // 12 s: last seen
      {},
      {}, // two scans with the head up end it
    ]);
    deepStrictEqual(events, [
      { kind: "down-start", atMs: 2_000, durationMs: 8_000 },
      { kind: "down-end", startMs: 2_000, durationMs: 12_000 },
    ]);
    deepStrictEqual(open, []);
  });

  test("no face does not start a looking-down episode", () => {
    const { events } = run([{ faces: 0 }, { faces: 0 }, { faces: 0 }, { faces: 0 }, { faces: 0 }]);
    deepStrictEqual(events, []);
  });

  test("two faces don't count as looking down", () => {
    const { events } = run([
      { down: true, faces: 2 },
      { down: true, faces: 2 },
      { down: true, faces: 2 },
      { down: true, faces: 2 },
    ]);
    deepStrictEqual(events, []);
  });

  test("with slower scans, looking down still needs about 8 s", () => {
    // 6 s apart: one scan isn't enough, two (12 s) are.
    deepStrictEqual(run([{ down: true }, {}, {}], 6_000).events, []);
    deepStrictEqual(run([{ down: true }, { down: true }], 6_000).events, [
      { kind: "down-start", atMs: 0, durationMs: 12_000 },
    ]);
  });

  test("an episode's length counts the interval the scans were made at", () => {
    const { open } = run([{ phone: 0.9 }, { phone: 0.9 }], 6_000);
    deepStrictEqual(open, [{ kind: "phone-end", startMs: 0, durationMs: 12_000 }]);
  });
});

describe("scan interval", () => {
  test("a fast computer scans every 2 s", () => {
    strictEqual(nextScanInterval({ current: PHONE_SCAN_MS, avgScanMs: 40, lateMs: 5 }), 2_000);
  });

  test("slow scans are spread out to take at most 5 % of the time", () => {
    strictEqual(nextScanInterval({ current: PHONE_SCAN_MS, avgScanMs: 200, lateMs: 5 }), 4_000);
  });

  test("never less often than every 6 s", () => {
    strictEqual(nextScanInterval({ current: 4_000, avgScanMs: 900, lateMs: 5 }), PHONE_SCAN_MAX_MS);
    strictEqual(
      nextScanInterval({ current: 5_000, avgScanMs: 40, lateMs: 3_000 }),
      PHONE_SCAN_MAX_MS,
    );
  });

  test("a late timer (a busy browser) slows the scans down", () => {
    strictEqual(nextScanInterval({ current: 2_000, avgScanMs: 40, lateMs: 800 }), 3_000);
  });

  test("when the load eases, the interval comes back a step at a time", () => {
    let interval = PHONE_SCAN_MAX_MS;
    const seen: number[] = [];
    while (interval > PHONE_SCAN_MS) {
      interval = nextScanInterval({ current: interval, avgScanMs: 40, lateMs: 5 });
      seen.push(interval);
    }
    deepStrictEqual(seen, [5_100, 4_335, 3_685, 3_132, 2_662, 2_263, 2_000]);
  });
});
