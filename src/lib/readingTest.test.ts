import { describe, test } from "node:test";
import { deepStrictEqual, ok, strictEqual } from "node:assert";
import { makeReadingTest, PASSAGES, READING_PASSAGES } from "./readingTest";

describe("reading comprehension test", () => {
  test("every text has four statements, each with a reason", () => {
    for (const p of PASSAGES) {
      strictEqual(p.statements.length, 4, p.title);
      for (const s of p.statements) ok(s.why.length > 10, s.text);
    }
  });

  test("all three answers are used, none much more than the others", () => {
    const counts = [0, 1, 2].map(
      (v) => PASSAGES.flatMap((p) => p.statements).filter((s) => s.verdict === v).length,
    );
    for (const c of counts) ok(c >= 7, `counts ${counts.join("/")}`);
  });

  test("a test has four different texts, the same for the same seed", () => {
    const t = makeReadingTest(11);
    strictEqual(t.length, READING_PASSAGES);
    strictEqual(new Set(t.map((p) => p.title)).size, READING_PASSAGES);
    deepStrictEqual(makeReadingTest(11), t);
  });
});
