import { test } from "node:test";
import { deepStrictEqual, ok, strictEqual } from "node:assert";
import {
  beadAt,
  beadKey,
  hasShorterPeriod,
  KIEMURA_LENGTH,
  KIEMURA_LEVELS,
  makeKiemura,
  makeKiemuraTest,
  OPTION_COUNT,
  sameBead,
  type Cycles,
} from "./kiemurajono";
import { makeRng } from "./reasoningTest";

const cycleLengths = (c: Cycles) => [c.shape, c.color, c.size, c.dot].map((v) => v.length);

test("the same seed gives the same test", () => {
  deepStrictEqual(makeKiemuraTest(7), makeKiemuraTest(7));
  strictEqual(makeKiemuraTest(7).length, KIEMURA_LENGTH);
});

test("hasShorterPeriod finds a repeated shorter cycle", () => {
  ok(hasShorterPeriod(["a", "b", "a", "b"]));
  ok(hasShorterPeriod([1, 1, 1]));
  ok(!hasShorterPeriod(["a", "a", "b", "b"]));
  ok(!hasShorterPeriod(["a", "b", "b"]));
});

test("every puzzle follows its cycles and can be solved from what it shows", () => {
  const rng = makeRng(20261218);
  for (let n = 0; n < 400; n++) {
    for (const level of KIEMURA_LEVELS) {
      const p = makeKiemura(rng, level);
      const { cycles } = p;
      // The row and the missing figures are the cycles' figures in order.
      p.shown.forEach((b, i) => ok(sameBead(b, beadAt(cycles, i))));
      p.missing.forEach((b, i) => ok(sameBead(b, beadAt(cycles, p.shown.length + i))));
      // Every changing cycle is genuinely that long and seen at least twice over.
      for (const values of [cycles.shape, cycles.color, cycles.size, cycles.dot]) {
        ok(!hasShorterPeriod(values as unknown[]), `level ${level}: cycle has a shorter period`);
        ok(p.shown.length >= 2 * values.length, `level ${level}: cycle not shown twice`);
      }
      const changing = cycleLengths(cycles).filter((l) => l > 1);
      ok(changing.length >= 1);
      if (level >= 3) ok(new Set(changing).size >= 2, `level ${level}: cycles all the same length`);
      // Eight different choices with each missing figure among them.
      strictEqual(p.options.length, OPTION_COUNT);
      strictEqual(new Set(p.options.map(beadKey)).size, OPTION_COUNT);
      strictEqual(p.answer.length, p.missing.length);
      p.answer.forEach((a, i) => ok(a >= 0 && sameBead(p.options[a], p.missing[i])));
      // The missing figures fit after the last shown one on the same line.
      const lastLine = p.shown.length % p.perRow || p.perRow;
      ok(lastLine + p.missing.length <= p.perRow, `level ${level}: gap wraps to a new line`);
      ok(p.rules.length > 0);
    }
  }
});
