import { describe, test } from "node:test";
import { deepStrictEqual, ok, strictEqual } from "node:assert";
import { cellKey, describeCell, makeTest, TEST_LENGTH } from "./reasoningTest";

describe("reasoning practice test", () => {
  test("the same seed gives the same test", () => {
    deepStrictEqual(makeTest(42), makeTest(42));
  });

  test("every puzzle has nine pictures and six different choices, one of them the answer", () => {
    for (let seed = 1; seed <= 300; seed++) {
      const puzzles = makeTest(seed);
      strictEqual(puzzles.length, TEST_LENGTH);
      for (const p of puzzles) {
        strictEqual(p.cells.length, 9);
        strictEqual(p.options.length, 6);
        const keys = p.options.map(cellKey);
        strictEqual(new Set(keys).size, 6, `seed ${seed}: choices repeat`);
        strictEqual(keys.filter((k) => k === cellKey(p.cells[8])).length, 1);
        strictEqual(keys[p.answer], cellKey(p.cells[8]));
        ok(p.rules.length > 0);
      }
    }
  });

  test("the answer's description fits no other choice", () => {
    for (let seed = 1; seed <= 100; seed++) {
      for (const p of makeTest(seed)) {
        const words = p.options.map(describeCell);
        strictEqual(new Set(words).size, 6, `seed ${seed}: ${words.join(" | ")}`);
      }
    }
  });

  test("puzzles get harder, never easier", () => {
    const levels = makeTest(7).map((p) => p.level);
    deepStrictEqual(levels, [...levels].sort());
  });

  test("the test ends with expert puzzles, each with a rule beyond the plain row rules", () => {
    for (let seed = 1; seed <= 100; seed++) {
      const expert = makeTest(seed).filter((p) => p.level === 5);
      strictEqual(expert.length, 12);
      for (const p of expert) {
        const text = p.rules.join(" ");
        ok(/column|together|turned a quarter turn|neither/.test(text), `seed ${seed}: ${text}`);
      }
    }
  });

  test("black and white tiles and dots puzzles come up, never with an empty picture", () => {
    const kinds = new Set<string>();
    for (let seed = 1; seed <= 100; seed++) {
      for (const p of makeTest(seed)) {
        kinds.add(p.cells[0].kind);
        for (const c of [...p.cells, ...p.options]) {
          if (c.kind === "tiles") ok(c.black > 0 && c.black < 255);
          if (c.kind === "dots") ok(c.dots > 0);
        }
      }
    }
    for (const kind of [
      "shapes",
      "dial",
      "lines",
      "tiles",
      "dots",
      "paths",
      "stripes",
      "arrows",
      "bars",
      "frames",
    ])
      ok(kinds.has(kind), `no ${kind} puzzles`);
  });

  test("the answer is not always in the same place", () => {
    const places = new Set(makeTest(3).map((p) => p.answer));
    ok(places.size >= 4);
  });

  test("shapes stay inside their picture", () => {
    for (let seed = 1; seed <= 100; seed++) {
      for (const p of makeTest(seed)) {
        for (const c of [...p.cells, ...p.options]) {
          if (c.kind !== "shapes") continue;
          ok(c.count >= 1 && c.count <= 4);
          // Largest radius 14 × scale × 1.2 for pointed shapes; see PracticeTestFigure.
          const reach = 14 * c.scale * 1.2;
          ok(c.count !== 1 || reach <= 40);
          ok(c.count !== 2 || reach <= 22);
        }
      }
    }
  });
});
