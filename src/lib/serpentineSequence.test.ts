import { test } from "node:test";
import { deepStrictEqual, ok, strictEqual } from "node:assert";
import {
  beadAt,
  beadKey,
  figuresNeeded,
  hasShorterPeriod,
  SERPENTINE_LEVELS,
  levelPlan,
  makeSerpentine,
  makeSerpentineTest,
  OPTION_COUNT,
  period,
  sameBead,
  type Feature,
  type SerpentinePuzzle,
  type RuleKind,
} from "./serpentineSequence";
import { makeRng } from "./reasoningTest";

const FEATURES: Feature[] = ["shape", "color", "size", "dot"];

function many(
  level: (typeof SERPENTINE_LEVELS)[number],
  n: number,
  seed: number,
): SerpentinePuzzle[] {
  const rng = makeRng(seed);
  return Array.from({ length: n }, () => makeSerpentine(rng, level));
}

test("the same seed gives the same test, as long as asked for", () => {
  deepStrictEqual(makeSerpentineTest(7, 20), makeSerpentineTest(7, 20));
  for (const n of [5, 10, 13, 40, 100]) {
    strictEqual(makeSerpentineTest(n, n).length, n);
    strictEqual(levelPlan(n).length, n);
  }
});

test("a test goes from easy to hardest and has no two puzzles alike", () => {
  const plan = levelPlan(40);
  deepStrictEqual(
    plan,
    [...plan].sort((a, b) => a - b),
  );
  strictEqual(plan.filter((l) => l === 1).length, 8);
  strictEqual(plan.filter((l) => l === 4).length, 8);
  const t = makeSerpentineTest(3, 100);
  const keys = t.map((p) => [...p.shown, ...p.missing].map(beadKey).join("|"));
  strictEqual(new Set(keys).size, keys.length);
});

test("hasShorterPeriod finds a repeated shorter cycle", () => {
  ok(hasShorterPeriod(["a", "b", "a", "b"]));
  ok(hasShorterPeriod([1, 1, 1]));
  ok(!hasShorterPeriod(["a", "a", "b", "b"]));
  ok(!hasShorterPeriod(["a", "b", "b"]));
});

test("every puzzle follows its rules and shows enough to solve it", () => {
  for (const level of SERPENTINE_LEVELS) {
    for (const p of many(level, 400, 20261218 + level)) {
      const { rules } = p;
      p.shown.forEach((b, i) => ok(sameBead(b, beadAt(rules, i))));
      p.missing.forEach((b, i) => ok(sameBead(b, beadAt(rules, p.shown.length + i))));
      for (const f of FEATURES) {
        const r = rules[f];
        ok(p.shown.length >= figuresNeeded(r), `level ${level}: ${r.kind} not shown in full`);
        if (r.kind === "cycle") ok(!hasShorterPeriod(r.values), "cycle has a shorter period");
        if (r.kind === "runs" || r.kind === "bounce")
          strictEqual(new Set(r.values).size, r.values.length, `${r.kind} repeats a value`);
        if (r.kind === "bounce") ok(r.values.length >= 3);
        if (r.kind === "growing") ok(r.base !== r.mark);
        if (r.kind === "follows") {
          ok(rules[r.leader].kind !== "same" && rules[r.leader].kind !== "follows");
          ok(new Set(r.pairs.map(([, v]) => v)).size >= 2, "follows only one value");
          const leaderValues = new Set([...p.shown, ...p.missing].map((b) => b[r.leader]));
          for (const v of leaderValues) ok(r.pairs.some(([l]) => l === v));
        }
      }
      const changing = FEATURES.filter((f) => rules[f].kind !== "same");
      ok(changing.length >= 1);
      if (level >= 3) {
        const own = changing.map((f) => rules[f]).filter((r) => r.kind !== "follows");
        if (own.length >= 2) {
          const kinds = new Set(own.map((r) => `${r.kind}:${period(r)?.length ?? 0}`));
          ok(kinds.size >= 2, `level ${level}: every changing rule alike`);
        }
      }
      strictEqual(p.options.length, OPTION_COUNT);
      strictEqual(new Set(p.options.map(beadKey)).size, OPTION_COUNT);
      strictEqual(p.answer.length, p.missing.length);
      p.answer.forEach((a, i) => ok(a >= 0 && sameBead(p.options[a], p.missing[i])));
      const lastLine = p.shown.length % p.perRow || p.perRow;
      ok(lastLine + p.missing.length <= p.perRow, `level ${level}: gap wraps to a new line`);
      ok(p.explanation.length > 0);
    }
  }
});

test("the rules vary: every kind turns up, on every feature that can have it", () => {
  const seen = new Set<string>();
  for (const level of SERPENTINE_LEVELS) {
    for (const p of many(level, 300, 99 + level)) {
      for (const f of FEATURES) seen.add(`${level}:${p.rules[f].kind}`);
      for (const f of FEATURES) seen.add(`${f}:${p.rules[f].kind}`);
    }
  }
  const kinds: RuleKind[] = ["cycle", "runs", "bounce", "growing", "follows"];
  for (const k of kinds) ok(seen.has(`3:${k}`) && seen.has(`4:${k}`), `no ${k} on hard levels`);
  for (const k of ["cycle", "runs", "bounce"]) ok(seen.has(`1:${k}`), `no ${k} on the easy level`);
  for (const f of FEATURES) {
    for (const k of ["cycle", "runs", "growing", "follows"])
      ok(seen.has(`${f}:${k}`), `${f}: no ${k}`);
  }
  for (const f of ["shape", "color", "size"]) ok(seen.has(`${f}:bounce`), `${f}: no bounce`);
});
