import { describe, test } from "node:test";
import { deepStrictEqual, ok, strictEqual } from "node:assert";
import { makeSeriesTest, SERIES_LENGTH } from "./numberSeries";

const key = (o: number[]) => o.join(",");

for (const next of [1, 2] as const) {
  describe(`number series test, ${next} number${next === 1 ? "" : "s"} to find`, () => {
    test("the same seed gives the same test", () => {
      deepStrictEqual(makeSeriesTest(5, next), makeSeriesTest(5, next));
    });

    test("every series has six different choices of whole numbers, one of them the answer", () => {
      for (let seed = 1; seed <= 500; seed++) {
        const t = makeSeriesTest(seed, next);
        strictEqual(t.length, SERIES_LENGTH);
        for (const s of t) {
          strictEqual(s.next, next);
          ok(s.shown.length >= 5, `seed ${seed}: too few numbers`);
          strictEqual(s.options.length, 6);
          strictEqual(
            new Set(s.options.map(key)).size,
            6,
            `seed ${seed}: ${s.options.join(" / ")}`,
          );
          ok(s.options.every((o) => o.length === next && o.every(Number.isInteger)));
          ok(s.answer >= 0 && s.answer < 6);
          ok(s.rule.at(-1)!.endsWith(`${s.options[s.answer].join(" and ")}.`), s.rule.at(-1));
        }
      }
    });

    test("numbers stay readable: not negative and below 2000", () => {
      for (let seed = 1; seed <= 500; seed++) {
        for (const s of makeSeriesTest(seed, next)) {
          for (const n of [...s.shown, ...s.options.flat()])
            ok(n >= 0 && n < 2000, `seed ${seed}: ${n} in ${s.shown.join(",")}`);
        }
      }
    });

    test("series get harder, never easier", () => {
      const levels = makeSeriesTest(9, next).map((s) => s.level);
      deepStrictEqual(levels, [...levels].sort());
    });

    test("no series comes twice in a test", () => {
      for (let seed = 1; seed <= 300; seed++) {
        const keys = makeSeriesTest(seed, next).map((s) => key(s.shown));
        strictEqual(new Set(keys).size, keys.length, `seed ${seed}`);
      }
    });
  });
}

describe("two numbers to find", () => {
  test("some wrong choices have the right first number, so the second matters", () => {
    for (let seed = 1; seed <= 100; seed++) {
      for (const s of makeSeriesTest(seed, 2)) {
        const [a] = s.options[s.answer];
        ok(
          s.options.some((o, i) => i !== s.answer && o[0] === a),
          `seed ${seed}: ${s.options.join(" / ")}`,
        );
      }
    }
  });
});
