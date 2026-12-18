/* Test packages: aptitude tests an organisation picks for a position, with the
 * length, time limit and anti-cheat of each, sent to people as personal links
 * (/a/<token>). Shared by the app (making packages, reading results), the
 * server functions and the test pages, which run a test from a package with
 * its settings locked. */
import { z } from "zod";
import { TEST_LENGTH, TEST_MINUTES } from "@/lib/reasoningTest";
import { SERIES_LENGTH, SERIES_MINUTES } from "@/lib/numberSeries";
import { PASSAGES, READING_MINUTES, READING_PASSAGES } from "@/lib/readingTest";
import { COGNITIVE_LENGTH, COGNITIVE_MINUTES } from "@/lib/cognitiveTest";
import { MAX_COUNT as PERSONALITY_MAX } from "@/lib/personalityTest";
import {
  SERPENTINE_DEFAULT_LENGTH,
  SERPENTINE_MAX,
  SERPENTINE_MIN,
} from "@/lib/serpentineSequence";
import type { IntegrityReport, IntegritySettings } from "@/lib/aptitudeIntegrity";

export const TEST_KEYS = [
  "matrix-reasoning",
  "matrigma",
  "number-series",
  "reading",
  "cognitive",
  "serpentine-sequence",
  "personality",
] as const;
export type TestKey = (typeof TEST_KEYS)[number];

export interface TestInfo {
  name: string;
  /** What one counts: puzzles, series, texts… (plural, lower case). */
  unit: string;
  /** How many there may be, and how many unless chosen otherwise. */
  min: number;
  max: number;
  defaultCount: number;
  /** A time limit can be set (the personality questionnaire has none). */
  timed: boolean;
  /** The suggested time limit for a given length, in minutes. */
  minutesFor: (count: number) => number;
  /** Right and wrong answers, so a score (a questionnaire has a profile instead). */
  scored: boolean;
}

const per = (minutes: number, length: number) => (count: number) =>
  Math.max(1, Math.round((minutes * count) / length));

export const TESTS: Record<TestKey, TestInfo> = {
  "matrix-reasoning": {
    name: "Matrix reasoning",
    unit: "puzzles",
    min: 5,
    max: TEST_LENGTH,
    defaultCount: TEST_LENGTH,
    timed: true,
    minutesFor: per(TEST_MINUTES, TEST_LENGTH),
    scored: true,
  },
  matrigma: {
    name: "Matrigma",
    unit: "puzzles",
    min: 5,
    max: 30,
    defaultCount: 15,
    timed: true,
    minutesFor: per(12, 15),
    scored: true,
  },
  "number-series": {
    name: "Number series",
    unit: "series",
    min: 5,
    max: SERIES_LENGTH,
    defaultCount: SERIES_LENGTH,
    timed: true,
    minutesFor: per(SERIES_MINUTES, SERIES_LENGTH),
    scored: true,
  },
  reading: {
    name: "Reading comprehension",
    unit: "texts",
    min: 1,
    max: PASSAGES.length,
    defaultCount: READING_PASSAGES,
    timed: true,
    minutesFor: per(READING_MINUTES, READING_PASSAGES),
    scored: true,
  },
  cognitive: {
    name: "Cognitive assessment",
    unit: "questions",
    min: 10,
    max: COGNITIVE_LENGTH,
    defaultCount: COGNITIVE_LENGTH,
    timed: true,
    minutesFor: per(COGNITIVE_MINUTES, COGNITIVE_LENGTH),
    scored: true,
  },
  "serpentine-sequence": {
    name: "Serpentine sequence puzzle",
    unit: "puzzles",
    min: SERPENTINE_MIN,
    max: SERPENTINE_MAX,
    defaultCount: SERPENTINE_DEFAULT_LENGTH,
    timed: true,
    minutesFor: (count) => count,
    scored: true,
  },
  personality: {
    name: "Personality",
    unit: "statements",
    min: 10,
    max: PERSONALITY_MAX,
    defaultCount: 60,
    timed: false,
    minutesFor: (count) => Math.max(1, Math.round(count / 6)),
    scored: false,
  },
};

/** One test of a package, as it is to be taken. */
export interface PackageTest {
  test: TestKey;
  count: number;
  /** The time limit in minutes, or null for none. */
  minutes: number | null;
  integrity: IntegritySettings;
}

const IntegritySchema = z.object({
  enabled: z.boolean(),
  mouseOnly: z.boolean(),
  requireFullscreen: z.boolean(),
  cameraMonitoring: z.boolean(),
  microphoneMonitoring: z.boolean().optional(),
});

export const PackageTestSchema = z
  .object({
    test: z.enum(TEST_KEYS),
    count: z.number().int(),
    minutes: z.number().int().min(1).max(240).nullable(),
    integrity: IntegritySchema,
  })
  .refine((t) => t.count >= TESTS[t.test].min && t.count <= TESTS[t.test].max, {
    message: "The number of questions is out of range for this test",
  })
  .refine((t) => TESTS[t.test].timed || t.minutes === null, {
    message: "This test has no time limit",
  });

export const PackageTestsSchema = z.array(PackageTestSchema).min(1).max(TEST_KEYS.length);

/**
 * A test of a package with its usual settings: full length, suggested time,
 * and every anti-cheat check on (full screen, mouse only, webcam, microphone).
 */
export function defaultPackageTest(test: TestKey): PackageTest {
  const info = TESTS[test];
  return {
    test,
    count: info.defaultCount,
    minutes: info.timed ? info.minutesFor(info.defaultCount) : null,
    integrity: {
      enabled: true,
      mouseOnly: true,
      requireFullscreen: true,
      cameraMonitoring: true,
      microphoneMonitoring: true,
    },
  };
}

/**
 * `n` of `items`, spread evenly from first to last: the tests list their
 * questions from easy to hard, so a shorter test keeps the same range.
 */
export function pickSpread<T>(items: readonly T[], n: number): T[] {
  if (n >= items.length) return [...items];
  if (n <= 0) return [];
  if (n === 1) return [items[Math.floor((items.length - 1) / 2)]];
  return Array.from({ length: n }, (_, k) => items[Math.round((k * (items.length - 1)) / (n - 1))]);
}

/** What a finished test sends back. */
export interface TestOutcome {
  /** Right answers, or null for a questionnaire. */
  score: number | null;
  /** Questions in the test. */
  total: number;
  answered: number;
  usedMs: number;
  outOfTime: boolean;
  /** What else the results show: a profile's trait scores, results by level… */
  details: Record<string, unknown>;
  /** The anti-cheat report, text only (no camera snapshots: they never leave the device). */
  integrity: StoredIntegrity | null;
}

export interface StoredIntegrity {
  score: number;
  verdict: IntegrityReport["verdict"];
  verdictLabel: string;
  summary: string;
  flags: IntegrityReport["flags"];
  totalAwayMs: number;
  focusLossCount: number;
  cameraFlagCount: number;
  /** The camera's findings, each with its time and question, without pictures. */
  cameraFindings: { atMs: number; question: string; reason: string }[];
}

/** The report as kept on the server: what it says, without the camera's snapshots. */
export function storedIntegrity(r: IntegrityReport): StoredIntegrity {
  return {
    score: r.score,
    verdict: r.verdict,
    verdictLabel: r.verdictLabel,
    summary: r.summary,
    flags: r.flags,
    totalAwayMs: r.totalAwayMs,
    focusLossCount: r.focusLossCount,
    cameraFlagCount: r.cameraFlagCount,
    cameraFindings: r.cameraChecks
      .filter((c) => c.status === "flagged")
      .slice(0, 50)
      .map((c) => ({ atMs: c.atMs, question: c.questionLabel, reason: c.reason })),
  };
}

export const TestOutcomeSchema = z.object({
  score: z.number().int().min(0).nullable(),
  total: z.number().int().min(0).max(1000),
  answered: z.number().int().min(0).max(1000),
  usedMs: z
    .number()
    .int()
    .min(0)
    .max(24 * 3600_000),
  outOfTime: z.boolean(),
  details: z.record(z.string(), z.unknown()),
  integrity: z
    .object({
      score: z.number(),
      verdict: z.enum(["high", "medium", "low"]),
      verdictLabel: z.string().max(200),
      summary: z.string().max(2000),
      flags: z
        .array(
          z.object({
            id: z.string().max(100),
            severity: z.enum(["info", "warning", "critical"]),
            title: z.string().max(500),
            detail: z.string().max(2000),
          }),
        )
        .max(60),
      totalAwayMs: z.number().min(0),
      focusLossCount: z.number().int().min(0),
      cameraFlagCount: z.number().int().min(0),
      cameraFindings: z
        .array(
          z.object({
            atMs: z.number().min(0),
            question: z.string().max(200),
            reason: z.string().max(500),
          }),
        )
        .max(50),
    })
    .nullable(),
});

/** The search params of a test page opened from a package: the link's token and the test's place. */
export interface AssignmentSearch {
  a?: string;
  i?: number;
}

export function parseAssignmentSearch(search: Record<string, unknown>): AssignmentSearch {
  const a = search["a"];
  const i = Number(search["i"]);
  return typeof a === "string" && /^[A-Za-z0-9_-]{16,80}$/.test(a) && Number.isInteger(i) && i >= 0
    ? { a, i }
    : {};
}

/** Minutes as "25 min", or "No time limit". */
export function minutesLabel(minutes: number | null): string {
  return minutes === null ? "No time limit" : `${minutes} min`;
}

/** The deadline that holds for a person: their own, or else the package's. */
export function effectiveDeadline(
  invite: { deadline: string | null },
  pkg: { deadline?: string | null } | null | undefined,
): string | null {
  return invite.deadline ?? pkg?.deadline ?? null;
}

/* ---------- Each test in one go ---------- */

/** How often a running test's page tells the server it is still open. */
export const RUN_PING_MS = 20_000;
/**
 * A running test that has been quiet this long has been left (closed, or the
 * computer went to sleep). Well above the ping, which a browser may slow to
 * once a minute in a tab in the background.
 */
export const RUN_STALE_MS = 90_000;

/**
 * Where a test of a package stands. A test is taken once: "running" while its
 * page is open, then "done", or "interrupted" if it was left before the end;
 * neither can be started again.
 */
export type TestStatus = "todo" | "running" | "interrupted" | "done";

export interface RunState {
  started_at: string;
  finished_at: string | null;
  interrupted_at?: string | null;
  last_seen_at?: string | null;
}

/** The time before which a running test's last sign of life means it was left. */
export const staleBefore = (now = Date.now()) => new Date(now - RUN_STALE_MS).toISOString();

export function testStatus(r: RunState | null | undefined, now = Date.now()): TestStatus {
  if (!r) return "todo";
  if (r.finished_at) return "done";
  if (r.interrupted_at) return "interrupted";
  const seen = new Date(r.last_seen_at ?? r.started_at).getTime();
  return now - seen > RUN_STALE_MS ? "interrupted" : "running";
}

/** All of a person's tests are behind them: each done or interrupted. */
export const allSettled = (statuses: TestStatus[]) =>
  statuses.length > 0 && statuses.every((s) => s === "done" || s === "interrupted");

/* ---------- The summary report when all tests are done ---------- */

/** What the summary needs of a stored result. */
export interface SummarySource {
  item_index: number;
  finished_at: string | null;
  interrupted_at?: string | null;
  score: number | null;
  total: number | null;
  answered: number | null;
  used_ms: number | null;
  out_of_time: boolean | null;
  details: Record<string, unknown> | null;
  integrity: StoredIntegrity | null;
}

export interface SummaryLine {
  name: string;
  finished: boolean;
  /** "18 of 20 right", or "60 of 60 statements answered". */
  result: string;
  /** Right answers as a percentage, for scored tests. */
  percent: number | null;
  /** "12:05 of 20:00 · time ran out". */
  time: string;
  /** The personality profile, 0–100 a trait. */
  traits: { name: string; score: number | null }[];
  /** Only in the evaluator's report. */
  integrity: Pick<StoredIntegrity, "score" | "verdict" | "verdictLabel" | "summary"> | null;
}

export interface Summary {
  lines: SummaryLine[];
  /**
   * The mean percentage right of the scored tests behind the person, each
   * weighing the same; an interrupted one counts as 0 %, as in the people
   * list's Overall (personOverall). Null if there are none.
   */
  averagePercent: number | null;
  /** How many tests the average is over, and how many of them were interrupted. */
  averageOf: number;
  interruptedCounted: number;
}

/** The average as a sentence, e.g. "Average of the scored tests: 40 % (an interrupted test counts as 0 %)". */
export function averageLabel(summary: Summary): string | null {
  if (summary.averagePercent === null) return null;
  const n = summary.interruptedCounted;
  const note =
    n === 0
      ? ""
      : n === 1
        ? " (an interrupted test counts as 0 %)"
        : ` (${n} interrupted tests count as 0 %)`;
  return `Average of the scored tests: ${summary.averagePercent} %${note}`;
}

/** Milliseconds as m:ss. */
export const minSec = (ms: number) => {
  const s = Math.max(0, Math.round(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

/**
 * Each test's result in a line, for the report the person and their evaluator
 * get when all the tests are done. `forEvaluator` adds the integrity verdicts,
 * which the person taking the tests doesn't see.
 */
export function buildSummary(
  tests: PackageTest[],
  results: SummarySource[],
  forEvaluator: boolean,
): Summary {
  const lines = tests.map((t, i): SummaryLine => {
    const info = TESTS[t.test];
    const r = results.find((x) => x.item_index === i);
    if (!r?.finished_at) {
      return {
        name: info.name,
        finished: false,
        result: r?.interrupted_at ? "Interrupted: left before the end" : "Not done",
        percent: null,
        time: "",
        traits: [],
        integrity: null,
      };
    }
    const total = r.total ?? 0;
    const answered = Math.min(r.answered ?? 0, total);
    const percent = r.score === null ? null : total ? Math.round((100 * r.score) / total) : 0;
    const result =
      r.score === null
        ? `${answered} of ${total} ${info.unit} answered`
        : `${r.score} of ${total} right` +
          (answered < total ? ` (${total - answered} unanswered)` : "");
    const time =
      minSec(r.used_ms ?? 0) +
      (t.minutes !== null ? ` of ${t.minutes}:00` : "") +
      (r.out_of_time ? " · time ran out" : "");
    const rawTraits = r.details?.["traits"];
    const traits = Array.isArray(rawTraits)
      ? (rawTraits as { name?: unknown; score?: unknown }[]).map((x) => ({
          name: String(x.name ?? ""),
          score: typeof x.score === "number" ? Math.round(x.score) : null,
        }))
      : [];
    const integrity =
      forEvaluator && r.integrity
        ? {
            score: r.integrity.score,
            verdict: r.integrity.verdict,
            verdictLabel: r.integrity.verdictLabel,
            summary: r.integrity.summary,
          }
        : null;
    return { name: info.name, finished: true, result, percent, time, traits, integrity };
  });
  const scored = lines.filter((l) => l.percent !== null).map((l) => l.percent as number);
  // An interrupted scored test can't be taken again: it counts as 0 %.
  const interrupted = tests.filter((t, i) => {
    const r = results.find((x) => x.item_index === i);
    return TESTS[t.test].scored && !r?.finished_at && !!r?.interrupted_at;
  }).length;
  const all = [...scored, ...Array.from({ length: interrupted }, () => 0)];
  return {
    lines,
    averagePercent: all.length ? Math.round(all.reduce((a, b) => a + b, 0) / all.length) : null,
    averageOf: all.length,
    interruptedCounted: interrupted,
  };
}

/* ---------- Comparing people in a package ---------- */

/** A result as the people list has it: the summary's facts and the run's state. */
export type PersonResult = SummarySource & RunState;

const VERDICT_RANK = { high: 0, medium: 1, low: 2 } as const;

export interface PersonOverall {
  /**
   * The mean percentage right over the scored tests that are behind the
   * person, each test weighing the same; an interrupted test counts as 0 %,
   * as it can't be taken again. Null until a scored test is done.
   */
  percent: number | null;
  /** Tests done, and interrupted, of `total`. */
  done: number;
  interrupted: number;
  total: number;
  /** The weakest integrity verdict of the tests done with anti-cheat. */
  worstVerdict: StoredIntegrity["verdict"] | null;
}

export function personOverall(
  tests: PackageTest[],
  results: PersonResult[],
  now = Date.now(),
): PersonOverall {
  const percents: number[] = [];
  let done = 0;
  let interrupted = 0;
  let worst: StoredIntegrity["verdict"] | null = null;
  tests.forEach((t, i) => {
    const r = results.find((x) => x.item_index === i);
    const status = testStatus(r, now);
    if (status === "done" && r) {
      done += 1;
      // Rounded as each test shows it, so the mean matches the summary report's.
      if (r.score !== null) percents.push(r.total ? Math.round((100 * r.score) / r.total) : 0);
      const v = r.integrity?.verdict;
      if (v && (worst === null || VERDICT_RANK[v] > VERDICT_RANK[worst])) worst = v;
    } else if (status === "interrupted") {
      interrupted += 1;
      if (TESTS[t.test].scored) percents.push(0);
    }
  });
  return {
    percent: percents.length
      ? Math.round(percents.reduce((a, b) => a + b, 0) / percents.length)
      : null,
    done,
    interrupted,
    total: tests.length,
    worstVerdict: worst,
  };
}

/**
 * One test's result as a number to sort by: the percentage right, or for a
 * questionnaire the share of statements answered; -1 for interrupted, so it
 * comes after every result; null when there is nothing yet.
 */
export function testSortValue(r: PersonResult | undefined, now = Date.now()): number | null {
  const status = testStatus(r, now);
  if (status === "interrupted") return -1;
  if (status !== "done" || !r) return null;
  const total = r.total ?? 0;
  if (r.score !== null) return total ? (100 * r.score) / total : 0;
  return total ? (100 * Math.min(r.answered ?? 0, total)) / total : 0;
}

/**
 * The places of people by their overall percentage, best first: equal
 * percentages share a place (1, 2, 2, 4). People without one get none.
 */
export function ranks(percents: Map<string, number | null>): Map<string, number> {
  const scored = [...percents].filter((e): e is [string, number] => e[1] !== null);
  const out = new Map<string, number>();
  for (const [id, p] of scored) out.set(id, 1 + scored.filter(([, q]) => q > p).length);
  return out;
}

/** A person's overall place among the people of a package, as the report tells it. */
export interface PackagePlace {
  /** 1 for the best; equal percentages share a place. */
  place: number;
  /** People with an overall percentage so far. */
  of: number;
  invited: number;
  /** People who have taken all their tests. */
  finished: number;
}

/** Where `id` stands by overall percentage, or null if they have none. */
export function placeAmong(
  overalls: Map<string, number | null>,
  id: string,
  counts: { invited: number; finished: number },
): PackagePlace | null {
  const place = ranks(overalls).get(id);
  if (place === undefined) return null;
  const of = [...overalls.values()].filter((p) => p !== null).length;
  return { place, of, ...counts };
}

/** The place as a sentence, e.g. "Overall place: 2 of 5 with results so far (7 invited, 3 finished)". */
export function placeLabel(p: PackagePlace): string {
  const where =
    p.of === 1 ? "the only one with results so far" : `${p.place} of ${p.of} with results so far`;
  return `Overall place: ${where} (${p.invited} invited, ${p.finished} finished)`;
}
