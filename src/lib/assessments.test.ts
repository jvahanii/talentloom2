import { describe, test } from "node:test";
import { deepStrictEqual, ok, strictEqual } from "node:assert";
import {
  PackageTestSchema,
  PackageTestsSchema,
  TESTS,
  TEST_KEYS,
  TestOutcomeSchema,
  defaultPackageTest,
  parseAssignmentSearch,
  pickSpread,
} from "./assessments";

describe("test packages", () => {
  test("a shorter test keeps the range from easiest to hardest", () => {
    const items = Array.from({ length: 45 }, (_, i) => i);
    deepStrictEqual(pickSpread(items, 5), [0, 11, 22, 33, 44]);
    strictEqual(new Set(pickSpread(items, 44)).size, 44);
    deepStrictEqual(pickSpread(items, 45), items);
    deepStrictEqual(pickSpread(items, 60), items);
    deepStrictEqual(pickSpread(items, 1), [22]);
  });

  test("every test's usual settings are valid", () => {
    for (const k of TEST_KEYS) {
      const t = defaultPackageTest(k);
      ok(PackageTestSchema.safeParse(t).success, k);
      strictEqual(t.minutes === null, !TESTS[k].timed, k);
    }
    ok(PackageTestsSchema.safeParse(TEST_KEYS.map(defaultPackageTest)).success);
    strictEqual(PackageTestsSchema.safeParse([]).success, false);
  });

  test("lengths out of range and a time limit on the questionnaire are refused", () => {
    const base = defaultPackageTest("matrix-reasoning");
    strictEqual(PackageTestSchema.safeParse({ ...base, count: 46 }).success, false);
    strictEqual(PackageTestSchema.safeParse({ ...base, count: 4 }).success, false);
    const personality = defaultPackageTest("personality");
    strictEqual(PackageTestSchema.safeParse({ ...personality, minutes: 10 }).success, false);
  });

  test("a test page opened from a link reads its token and place, nothing else", () => {
    const token = "a".repeat(64);
    deepStrictEqual(parseAssignmentSearch({ a: token, i: "2" }), { a: token, i: 2 });
    deepStrictEqual(parseAssignmentSearch({ a: token }), {});
    deepStrictEqual(parseAssignmentSearch({ a: "x y", i: 0 }), {});
    deepStrictEqual(parseAssignmentSearch({ a: token, i: -1 }), {});
  });

  test("an outcome with a report passes the server's check", () => {
    const outcome = {
      score: 30,
      total: 45,
      answered: 44,
      usedMs: 1_000_000,
      outOfTime: false,
      details: { byGroup: [{ group: "Easy", right: 9, total: 9 }] },
      integrity: {
        score: 82,
        verdict: "high" as const,
        verdictLabel: "High",
        summary: "Fine",
        flags: [{ id: "x", severity: "info" as const, title: "T", detail: "D" }],
        totalAwayMs: 0,
        focusLossCount: 0,
        cameraFlagCount: 1,
        cameraFindings: [{ atMs: 2000, question: "Puzzle 1", reason: "Phone" }],
      },
    };
    ok(TestOutcomeSchema.safeParse(outcome).success);
    ok(TestOutcomeSchema.safeParse({ ...outcome, integrity: null }).success);
  });
});
