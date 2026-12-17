import { describe, test } from "node:test";
import { deepStrictEqual, ok, strictEqual } from "node:assert";
import { makeSeriesTest, SERIES_LENGTH } from "./numberSeries";

describe("number series test", () => {
  test("the same seed gives the same test", () => {
    deepStrictEqual(makeSeriesTest(5), makeSeriesTest(5));
  });

  test("every series has six different whole-number choices, one of them the answer", () => {
    for (let seed = 1; seed <= 500; seed++) {
      const test = makeSeriesTest(seed);
      strictEqual(test.length, SERIES_LENGTH);
      for (const s of test) {
        ok(s.shown.length >= 5, `seed ${seed}: too few numbers`);
        strictEqual(s.options.length, 6);
        strictEqual(new Set(s.options).size, 6, `seed ${seed}: ${s.options.join(", ")}`);
        ok(s.options.every(Number.isInteger));
        ok(s.answer >= 0 && s.answer < 6);
        ok(s.rule.at(-1)!.endsWith(`${s.options[s.answer]}.`));
      }
    }
  });

  test("numbers stay readable: positive and below 2000", () => {
    for (let seed = 1; seed <= 500; seed++) {
      for (const s of makeSeriesTest(seed)) {
        for (const n of [...s.shown, s.options[s.answer]])
          ok(n >= 0 && n < 2000, `seed ${seed}: ${n}`);
      }
    }
  });

  test("series get harder, never easier", () => {
    const levels = makeSeriesTest(9).map((s) => s.level);
    deepStrictEqual(levels, [...levels].sort());
  });
});

describe("number series variety", () => {
  test("no series comes twice in a test", () => {
    for (let seed = 1; seed <= 300; seed++) {
      const keys = makeSeriesTest(seed).map((s) => s.shown.join(","));
      strictEqual(new Set(keys).size, keys.length, `seed ${seed}`);
    }
  });
});
