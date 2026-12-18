import { describe, test } from "node:test";
import { deepStrictEqual, ok, strictEqual } from "node:assert";
import {
  ITEMS,
  MAX_COUNT,
  makePersonalityTest,
  parseCount,
  scoreTraits,
  TRAITS,
} from "./personalityTest";

describe("personality test", () => {
  test("each trait has forty statements, twenty of them worded the other way round", () => {
    strictEqual(ITEMS.length, 200);
    strictEqual(new Set(ITEMS.map((i) => i.text)).size, ITEMS.length, "a statement repeats");
    for (const { id } of TRAITS) {
      const mine = ITEMS.filter((i) => i.trait === id);
      strictEqual(mine.length, 40, id);
      strictEqual(mine.filter((i) => i.reversed).length, 20, id);
    }
  });

  test("every statement has its own id: the trait's letter, 1–20 straight and 21–40 the other way round", () => {
    strictEqual(new Set(ITEMS.map((i) => i.id)).size, ITEMS.length);
    for (const it of ITEMS) {
      const m = /^([ocaes])(\d+)$/.exec(it.id);
      ok(m, it.id);
      strictEqual(m[1], it.trait === "stability" ? "s" : it.trait[0], it.id);
      strictEqual(Number(m[2]) > 20, it.reversed, it.id);
    }
    strictEqual(
      ITEMS.find((i) => i.id === "o1")?.text,
      "I enjoy trying out new ways of doing things.",
    );
  });

  test("any length from 1 to 200 shares the statements evenly between the traits and both ways", () => {
    for (let count = 1; count <= MAX_COUNT; count++) {
      const items = makePersonalityTest(count * 31, count);
      strictEqual(items.length, count);
      strictEqual(new Set(items.map((i) => i.text)).size, count, `${count}: a statement repeats`);
      const perTrait = TRAITS.map(({ id }) => items.filter((i) => i.trait === id));
      const sizes = perTrait.map((m) => m.length);
      ok(Math.max(...sizes) - Math.min(...sizes) <= 1, `${count}: ${sizes.join(",")}`);
      for (const mine of perTrait) {
        const reversed = mine.filter((i) => i.reversed).length;
        ok(Math.abs(mine.length - 2 * reversed) <= 1, `${count}: ${reversed} of ${mine.length}`);
      }
    }
    strictEqual(makePersonalityTest(7).length, ITEMS.length);
  });

  test("the length typed must be a whole number from 1 to 200", () => {
    strictEqual(parseCount("45"), 45);
    strictEqual(parseCount(" 200 "), 200);
    for (const bad of ["", "0", "201", "4.5", "-3", "ten"]) strictEqual(parseCount(bad), null, bad);
  });

  test("a trait without statements has no score and isn't flagged", () => {
    const items = makePersonalityTest(3, 2);
    const scores = scoreTraits(
      items,
      items.map(() => 4),
    );
    strictEqual(scores.filter((s) => s.count === 0).length, 3);
    for (const s of scores.filter((s) => s.count === 0)) {
      strictEqual(s.score, null);
      strictEqual(s.inconsistent, false);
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

  test("statements left unanswered when ending early don't count", () => {
    const items = makePersonalityTest(4);
    // The first half answered toward the trait, the rest skipped.
    const half = Math.floor(items.length / 2);
    const answers = items.map((i, k) => (k < half ? (i.reversed ? 0 : 4) : null));
    const scores = scoreTraits(items, answers);
    const answered = items.slice(0, half);
    for (const s of scores) {
      strictEqual(s.count, answered.filter((i) => i.trait === s.trait).length, s.trait);
      strictEqual(s.score, s.count ? 100 : null, s.trait);
    }
    for (const s of scoreTraits(
      items,
      items.map(() => null),
    ))
      strictEqual(s.score, null);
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
