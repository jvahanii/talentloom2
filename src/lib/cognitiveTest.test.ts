import { test } from "node:test";
import { deepStrictEqual, ok, strictEqual } from "node:assert";
import { AREAS, COGNITIVE_LENGTH, makeCognitiveTest } from "./cognitiveTest";

const SEEDS = Array.from({ length: 300 }, (_, i) => i * 7919 + 1);

test("a test has 50 questions: 16 verbal, 18 numerical, 16 abstract", () => {
  for (const seed of SEEDS) {
    const items = makeCognitiveTest(seed);
    strictEqual(items.length, COGNITIVE_LENGTH);
    const count = Object.fromEntries(
      AREAS.map((a) => [a, items.filter((i) => i.area === a).length]),
    );
    deepStrictEqual(count, { verbal: 16, numerical: 18, abstract: 16 });
  }
});

test("every question has one right answer among different choices", () => {
  for (const seed of SEEDS)
    for (const it of makeCognitiveTest(seed)) {
      const want = it.kind === "syllogism" ? 3 : 5;
      strictEqual(it.options.length, want, `${it.kind}: ${it.options.join(" / ")}`);
      strictEqual(new Set(it.options).size, want, `${it.kind}: ${it.options.join(" / ")}`);
      ok(it.answer >= 0 && it.answer < want, it.kind);
      ok(it.explanation.length > 0, it.kind);
      for (const o of it.options)
        ok(o.length > 0 && !/NaN|undefined|-\d/.test(o), `${it.kind}: ${o}`);
    }
});

test("the answers are right", () => {
  for (const seed of SEEDS)
    for (const it of makeCognitiveTest(seed)) {
      const right = it.options[it.answer];
      if (it.kind === "largest") {
        const value = (o: string) =>
          o.includes("/")
            ? Number(o.split("/")[0]) / Number(o.split("/")[1])
            : o.endsWith("%")
              ? Number(o.replace(" %", "")) / 100
              : Number(o);
        const values = it.options.map(value);
        strictEqual(value(right), Math.max(...values), it.options.join(" / "));
      }
      if (it.kind === "letters" || it.kind === "arrows" || it.kind === "series")
        ok(it.row && it.row.length >= 5, it.kind);
      if (it.kind === "word-problem" && !/€/.test(right))
        for (const o of it.options)
          ok(/^\d+( |$)/.test(o) && !/\.\d/.test(o), `${it.question}: ${it.options.join(" / ")}`);
      if (it.kind === "odd-one-out") ok(it.explanation[1].startsWith(right), it.explanation[1]);
    }
});

test("no word question repeats within a test", () => {
  for (const seed of SEEDS) {
    const words = makeCognitiveTest(seed)
      .filter((i) => i.kind === "antonym" || i.kind === "analogy")
      .map((i) => i.question);
    strictEqual(new Set(words).size, words.length);
  }
});

test("the same seed makes the same test, another seed another", () => {
  deepStrictEqual(makeCognitiveTest(5), makeCognitiveTest(5));
  ok(JSON.stringify(makeCognitiveTest(5)) !== JSON.stringify(makeCognitiveTest(6)));
});
