import { describe, test } from "node:test";
import { deepStrictEqual, ok, strictEqual } from "node:assert";
import { ITEMS, makePersonalityTest, scoreTraits, TRAITS } from "./personalityTest";

describe("personality test", () => {
  test("each trait has six statements, three of them worded the other way round", () => {
    for (const { id } of TRAITS) {
      const mine = ITEMS.filter((i) => i.trait === id);
      strictEqual(mine.length, 6, id);
      strictEqual(mine.filter((i) => i.reversed).length, 3, id);
    }
  });

  test("agreeing with a trait and disagreeing with its opposites scores 100", () => {
    const items = makePersonalityTest(4);
    const answers = items.map((i) => (i.reversed ? 0 : 4));
    for (const s of scoreTraits(items, answers)) {
      strictEqual(s.score, 100);
      strictEqual(s.inconsistent, false);
    }
  });

  test("the middle answer everywhere scores 50", () => {
    const items = makePersonalityTest(4);
    for (const s of scoreTraits(
      items,
      items.map(() => 2),
    ))
      strictEqual(s.score, 50);
  });

  test("agreeing with everything is flagged as inconsistent", () => {
    const items = makePersonalityTest(4);
    const scores = scoreTraits(
      items,
      items.map(() => 4),
    );
    ok(scores.every((s) => s.inconsistent));
    deepStrictEqual(
      scores.map((s) => s.score),
      TRAITS.map(() => 50),
    );
  });
});
