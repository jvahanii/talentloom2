import { describe, test } from "node:test";
import { deepStrictEqual, ok, strictEqual } from "node:assert";
import {
  PackageTestSchema,
  PackageTestsSchema,
  TESTS,
  TEST_KEYS,
  TestOutcomeSchema,
  averageLabel,
  buildSummary,
  defaultPackageTest,
  effectiveDeadline,
  RUN_STALE_MS,
  allSettled,
  parseAssignmentSearch,
  personOverall,
  placeAmong,
  placeLabel,
  ranks,
  testSortValue,
  pickSpread,
  testStatus,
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

  test("a person follows the package's deadline unless they have their own", () => {
    strictEqual(
      effectiveDeadline({ deadline: null }, { deadline: "2027-01-09T14:00:00Z" }),
      "2027-01-09T14:00:00Z",
    );
    strictEqual(
      effectiveDeadline({ deadline: "2027-02-01T10:00:00Z" }, { deadline: "2027-01-09T14:00:00Z" }),
      "2027-02-01T10:00:00Z",
    );
    strictEqual(effectiveDeadline({ deadline: null }, { deadline: null }), null);
    strictEqual(effectiveDeadline({ deadline: null }, null), null);
  });

  test("the summary lists each test, and integrity only for the evaluator", () => {
    const tests = [
      { ...defaultPackageTest("number-series"), count: 20, minutes: 15 },
      defaultPackageTest("personality"),
    ];
    const integrity = {
      score: 55,
      verdict: "medium" as const,
      verdictLabel: "Some doubts",
      summary: "Left the window twice.",
      flags: [],
      totalAwayMs: 4000,
      focusLossCount: 2,
      cameraFlagCount: 0,
      cameraFindings: [],
    };
    const results = [
      {
        item_index: 0,
        finished_at: "2026-12-18T10:00:00Z",
        score: 15,
        total: 20,
        answered: 18,
        used_ms: 754_000,
        out_of_time: true,
        details: {},
        integrity,
      },
      {
        item_index: 1,
        finished_at: "2026-12-18T10:20:00Z",
        score: null,
        total: 60,
        answered: 60,
        used_ms: 420_000,
        out_of_time: false,
        details: { traits: [{ trait: "o", name: "Openness", score: 71.6 }] },
        integrity: null,
      },
    ];
    const forPerson = buildSummary(tests, results, false);
    strictEqual(forPerson.lines[0].result, "15 of 20 right (2 unanswered)");
    strictEqual(forPerson.lines[0].percent, 75);
    strictEqual(forPerson.lines[0].time, "12:34 of 15:00 · time ran out");
    strictEqual(forPerson.lines[0].integrity, null);
    strictEqual(forPerson.lines[1].result, "60 of 60 statements answered");
    deepStrictEqual(forPerson.lines[1].traits, [{ name: "Openness", score: 72 }]);
    strictEqual(forPerson.averagePercent, 75);

    const forEvaluator = buildSummary(tests, results, true);
    strictEqual(forEvaluator.lines[0].integrity?.score, 55);
    strictEqual(forEvaluator.lines[1].integrity, null);

    const unfinished = buildSummary(tests, [results[1]], true);
    strictEqual(unfinished.lines[0].finished, false);
    strictEqual(unfinished.averagePercent, null);
  });

  test("a test is taken once: running while its page pings, interrupted once left", () => {
    const now = Date.parse("2026-12-18T12:00:00Z");
    const ago = (ms: number) => new Date(now - ms).toISOString();
    strictEqual(testStatus(undefined, now), "todo");
    strictEqual(testStatus({ started_at: ago(600_000), finished_at: ago(1000) }, now), "done");
    strictEqual(
      testStatus({ started_at: ago(600_000), finished_at: null, last_seen_at: ago(5_000) }, now),
      "running",
    );
    strictEqual(
      testStatus(
        { started_at: ago(600_000), finished_at: null, last_seen_at: ago(RUN_STALE_MS + 1) },
        now,
      ),
      "interrupted",
    );
    // Older rows have no pings: their start counts.
    strictEqual(testStatus({ started_at: ago(10_000), finished_at: null }, now), "running");
    strictEqual(
      testStatus(
        {
          started_at: ago(10_000),
          finished_at: null,
          interrupted_at: ago(1_000),
          last_seen_at: ago(0),
        },
        now,
      ),
      "interrupted",
    );
    ok(allSettled(["done", "interrupted"]));
    strictEqual(allSettled(["done", "running"]), false);
    strictEqual(allSettled([]), false);
  });

  test("the summary marks an interrupted test and counts it as 0 % in the average", () => {
    const tests = [defaultPackageTest("number-series"), defaultPackageTest("matrigma")];
    const s = buildSummary(
      tests,
      [
        {
          item_index: 0,
          finished_at: "2026-12-18T12:00:00Z",
          score: 10,
          total: 20,
          answered: 20,
          used_ms: 60_000,
          out_of_time: false,
          details: null,
          integrity: null,
        },
        {
          item_index: 1,
          finished_at: null,
          interrupted_at: "2026-12-18T12:05:00Z",
          score: null,
          total: null,
          answered: null,
          used_ms: null,
          out_of_time: null,
          details: null,
          integrity: null,
        },
      ],
      true,
    );
    strictEqual(s.lines[1].finished, false);
    ok(s.lines[1].result.startsWith("Interrupted"));
    strictEqual(s.averagePercent, 25); // (50 + 0) / 2, as in the people list
    strictEqual(s.averageOf, 2);
    strictEqual(s.interruptedCounted, 1);
    strictEqual(
      averageLabel(s),
      "Average of the scored tests: 25 % (an interrupted test counts as 0 %)",
    );
  });

  test("a person's overall is the mean of their scored tests, interrupted ones as 0", () => {
    const now = Date.parse("2026-12-18T12:00:00Z");
    const tests = [
      defaultPackageTest("matrigma"),
      defaultPackageTest("number-series"),
      defaultPackageTest("cognitive"),
      defaultPackageTest("personality"),
    ];
    const base = {
      started_at: "2026-12-18T11:00:00Z",
      answered: 10,
      used_ms: 1000,
      out_of_time: false,
      details: null,
      integrity: null,
    };
    const results = [
      {
        ...base,
        item_index: 0,
        finished_at: "2026-12-18T11:10:00Z",
        score: 8,
        total: 10,
        integrity: { verdict: "medium" } as never,
      },
      {
        ...base,
        item_index: 1,
        finished_at: null,
        interrupted_at: "2026-12-18T11:20:00Z",
        score: null,
        total: null,
      },
      { ...base, item_index: 3, finished_at: "2026-12-18T11:30:00Z", score: null, total: 20 },
    ];
    const o = personOverall(tests, results, now);
    strictEqual(o.percent, 40); // (80 + 0) / 2; cognitive not taken, personality unscored
    strictEqual(o.done, 2);
    strictEqual(o.interrupted, 1);
    strictEqual(o.total, 4);
    strictEqual(o.worstVerdict, "medium");
    strictEqual(personOverall(tests, [], now).percent, null);

    strictEqual(testSortValue(results[0], now), 80);
    strictEqual(testSortValue(results[1], now), -1);
    strictEqual(testSortValue(results[2], now), 50); // 10 of 20 statements answered
    strictEqual(testSortValue(undefined, now), null);
  });

  test("equal overall percentages share a place", () => {
    const places = ranks(
      new Map([
        ["a", 70],
        ["b", 90],
        ["c", 70],
        ["d", null],
        ["e", 10],
      ]),
    );
    deepStrictEqual(Object.fromEntries(places), { a: 2, b: 1, c: 2, e: 4 });
  });

  test("the evaluator's report tells the person's overall place", () => {
    const overalls = new Map<string, number | null>([
      ["a", 40],
      ["b", 75],
      ["c", null],
      ["d", 40],
    ]);
    const p = placeAmong(overalls, "d", { invited: 4, finished: 3 });
    deepStrictEqual(p, { place: 2, of: 3, invited: 4, finished: 3 });
    strictEqual(
      placeLabel(p!),
      "Overall place: 2 of 3 with results so far (4 invited, 3 finished)",
    );
    strictEqual(placeAmong(overalls, "c", { invited: 4, finished: 3 }), null);
    strictEqual(
      placeLabel({ place: 1, of: 1, invited: 3, finished: 1 }),
      "Overall place: the only one with results so far (3 invited, 1 finished)",
    );
  });

  test("the people list's overall matches the report's average", () => {
    const tests = [defaultPackageTest("matrigma"), defaultPackageTest("number-series")];
    const done = (item_index: number, score: number, total: number) => ({
      item_index,
      started_at: "2026-12-18T11:00:00Z",
      finished_at: "2026-12-18T11:10:00Z",
      score,
      total,
      answered: total,
      used_ms: 1000,
      out_of_time: false,
      details: null,
      integrity: null,
    });
    const results = [done(0, 2, 3), done(1, 1, 3)]; // 67 % and 33 %
    strictEqual(
      personOverall(tests, results).percent,
      buildSummary(tests, results, true).averagePercent,
    );
  });
});
