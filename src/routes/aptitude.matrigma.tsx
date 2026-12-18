import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, Clock3, RotateCcw } from "lucide-react";
import {
  AssignedDone,
  AssignedIntro,
  AssignedShell,
  outcomeIntegrity,
  useAssignment,
} from "@/components/aptitude/Assignment";
import { parseAssignmentSearch, type TestOutcome } from "@/lib/assessments";
import { MarketingShell } from "@/components/MarketingShell";
import {
  BTN_NAV,
  BTN_PRIMARY,
  BTN_SECONDARY,
  Choices,
  Explanation,
  LABEL,
  Matrix,
  MUTED,
  SMALL_WIDTH,
  TEST_WIDTH,
} from "@/components/aptitude/PuzzleParts";
import { clock, LETTERS, useNow } from "@/components/aptitude/timing";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  AntiCheatSetting,
  IntegrityProtectedArea,
  IntegrityReportCard,
  IntegrityStatusBar,
} from "@/components/aptitude/IntegrityGuard";
import {
  requestTestFullscreen,
  useIntegrityMonitor,
} from "@/components/aptitude/useIntegrityMonitor";
import {
  DEFAULT_INTEGRITY_SETTINGS,
  type IntegritySettings,
  type IntegritySnapshot,
} from "@/lib/aptitudeIntegrity";
import { nextLevel } from "@/lib/adaptiveLevel";
import {
  LEVEL_NAMES,
  LEVELS,
  makePuzzle,
  makeRng,
  type Level,
  type Puzzle,
} from "@/lib/reasoningTest";

const TITLE = "Matrigma practice test — Talentloom Aptitude";
const DESCRIPTION =
  "Practise for Matrigma with picture matrix puzzles that adapt to your answers, with the real test's time limits if you want them. Free, no sign-in.";

export const Route = createFileRoute("/aptitude/matrigma")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  validateSearch: parseAssignmentSearch,
  component: MatrigmaTest,
});

/** How many puzzles one test has. */
const ITEMS = 15;
/** The real test's limits, as Assessio states them: 12 minutes in all, a minute a puzzle. */
const TOTAL_MINUTES = 12;
const ITEM_SECONDS = 60;

type Item = {
  puzzle: Puzzle;
  chosen: number | null;
  /** The answer was looked at, so the puzzle doesn't count as right. */
  shown: boolean;
  startedAt: number;
  /** The puzzle's minute ran out before it was answered. */
  timedOut: boolean;
};

type Run = {
  seed: number;
  timed: boolean;
  items: Item[];
  startedAt: number;
  /** When the whole test's time runs out, or null without time limits. */
  deadline: number | null;
  finishedAt: number | null;
  integrity: IntegritySettings;
  integritySnapshot: IntegritySnapshot | null;
  /** How many puzzles the test has. */
  count: number;
  /** From a test package: answers can't be shown, and the results are saved, not shown. */
  assigned: boolean;
};

const isRight = (item: Item) => !item.shown && item.chosen === item.puzzle.answer;

/** The puzzle at place `n` (from 0), at a level that follows the answers so far. */
function nextItem(seed: number, items: Item[], now: number): Item {
  const last = items.length > 0 ? items[items.length - 1] : null;
  const level = nextLevel(LEVELS, last ? last.puzzle.level : null, last ? isRight(last) : false);
  // Each place has its own random generator, so the order of events can't change a puzzle.
  const puzzle = makePuzzle(makeRng(seed + items.length * 7919), level);
  return { puzzle, chosen: null, shown: false, startedAt: now, timedOut: false };
}

/** A finished test as a test package keeps it. */
function outcomeOf(run: Run): TestOutcome {
  const finishedAt = run.finishedAt ?? Date.now();
  const levels = run.items.map((i) => i.puzzle.level);
  return {
    score: run.items.filter(isRight).length,
    total: run.count,
    answered: run.items.filter((i) => i.chosen !== null).length,
    usedMs:
      (run.deadline === null ? finishedAt : Math.min(finishedAt, run.deadline)) - run.startedAt,
    outOfTime: run.deadline !== null && finishedAt >= run.deadline,
    details: {
      seen: run.items.length,
      highestLevel: Math.max(...levels),
      levels: run.items.map((i) => ({ level: i.puzzle.level, right: isRight(i) })),
    },
    integrity: outcomeIntegrity(run.integritySnapshot),
  };
}

function MatrigmaTest() {
  const [run, setRun] = useState<Run | null>(null);
  const [timed, setTimed] = useState(false);
  const [integrity, setIntegrity] = useState<IntegritySettings>(DEFAULT_INTEGRITY_SETTINGS);

  const assignment = useAssignment("matrigma", Route.useSearch());

  /** A test; `minutes` is the whole test's limit (a minute a puzzle as well), or null. */
  const begin = (
    minutes: number | null,
    settings: IntegritySettings,
    count: number,
    assigned: boolean,
  ) => {
    const now = Date.now();
    const seed = Math.floor(Math.random() * 2 ** 31);
    if (settings.enabled && settings.requireFullscreen) {
      void requestTestFullscreen();
    }
    setRun({
      seed,
      timed: minutes !== null,
      items: [nextItem(seed, [], now)],
      startedAt: now,
      deadline: minutes === null ? null : now + minutes * 60_000,
      finishedAt: null,
      integrity: settings,
      integritySnapshot: null,
      count,
      assigned,
    });
    window.scrollTo({ top: 0 });
  };
  const start = () => begin(timed ? TOTAL_MINUTES : null, integrity, ITEMS, false);

  if (assignment.active) {
    return (
      <AssignedShell assignment={assignment}>
        {!run ? (
          <AssignedIntro
            assignment={assignment}
            onStart={(c) => begin(c.minutes, c.integrity, c.count, true)}
          />
        ) : run.finishedAt === null ? (
          <Test run={run} setRun={setRun} />
        ) : (
          <AssignedDone assignment={assignment} outcome={outcomeOf(run)} />
        )}
      </AssignedShell>
    );
  }

  return (
    <MarketingShell plain appMenu>
      {!run ? (
        <Intro
          timed={timed}
          setTimed={setTimed}
          integrity={integrity}
          setIntegrity={setIntegrity}
          onStart={start}
        />
      ) : run.finishedAt === null ? (
        <Test run={run} setRun={setRun} />
      ) : (
        <Results
          run={run}
          onRestart={start}
          onChangeTime={() => {
            setRun(null);
            window.scrollTo({ top: 0 });
          }}
        />
      )}
    </MarketingShell>
  );
}

/* ---------- Before the test ---------- */

function Intro({
  timed,
  setTimed,
  integrity,
  setIntegrity,
  onStart,
}: {
  timed: boolean;
  setTimed: (t: boolean) => void;
  integrity: IntegritySettings;
  setIntegrity: (next: IntegritySettings) => void;
  onStart: () => void;
}) {
  // A fixed example, the same on the server and in the browser.
  const example = useMemo(() => makePuzzle(makeRng(20261218), 2), []);
  return (
    <section className="mx-auto max-w-5xl px-4 py-14 sm:px-6 sm:py-20">
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-7">
          <Link
            to="/aptitude"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-foreground/70 hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden />
            All aptitude tests
          </Link>
          <p className={`mt-8 ${LABEL}`}>Practice for Matrigma</p>
          <h1 className="mt-4 font-sans text-4xl leading-[1.1] font-semibold tracking-tight sm:text-5xl">
            Matrigma practice test
          </h1>
          <p className={`mt-5 text-lg leading-relaxed ${MUTED}`}>
            Matrigma is a reasoning test with picture matrices that employers use when hiring. It
            adapts to you: answer right and the next puzzle is harder, answer wrong and it is
            easier. This practice test works the same way.
          </p>
          <ul className="mt-6 grid gap-2 text-[0.95rem] sm:grid-cols-2">
            {[
              `${ITEMS} puzzles that adapt to you`,
              "Six choices in each puzzle",
              "No going back to earlier puzzles",
              "No sign-in, nothing saved",
            ].map((t) => (
              <li key={t} className="flex items-center gap-2">
                <Check className="h-4 w-4 shrink-0 text-[#e86fa6]" strokeWidth={3} aria-hidden />
                {t}
              </li>
            ))}
          </ul>

          <fieldset className="mt-8 rounded-[12px] border border-border bg-card px-4 py-4">
            <legend className="px-1 text-sm font-semibold">Time limits</legend>
            <label className="flex items-center gap-2 text-[0.95rem]">
              <input
                type="checkbox"
                checked={timed}
                onChange={(e) => setTimed(e.target.checked)}
                className="h-4 w-4 accent-[#e86fa6]"
              />
              Time limits like the real test
            </label>
            <p className={`mt-2 pl-6 text-sm ${MUTED}`}>
              {timed
                ? `${TOTAL_MINUTES} minutes in all and at most one minute a puzzle. When a puzzle's minute is up, the test moves on with the choice you have picked, if any.`
                : "No time limits: take as long as you like. The results show how long you took."}
            </p>
          </fieldset>

          <AntiCheatSetting settings={integrity} setSettings={setIntegrity} hasVisualPuzzles />

          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-4">
            <button type="button" onClick={onStart} className={BTN_PRIMARY}>
              Start the test
              <ArrowRight className="h-4 w-4" aria-hidden />
            </button>
            {timed && (
              <span className={`text-sm ${MUTED}`}>The clock starts when you press it.</span>
            )}
          </div>
          <p
            className={`mt-8 rounded-[12px] border border-border bg-card px-4 py-3 text-sm leading-relaxed ${MUTED}`}
          >
            Talentloom has no connection to Assessio, the maker of Matrigma. The puzzles are made by
            Talentloom for practice and are not Matrigma's own. The real test compares you with a
            large group of people and gives a score from 0 to 10; this practice test can't, so its
            result is for your own practice only.
          </p>
        </div>

        <div className="lg:col-span-5">
          <h2 className="font-sans text-xl font-semibold tracking-tight">How it works</h2>
          <ol
            className={`mt-3 list-decimal space-y-2 pl-5 text-[0.95rem] leading-relaxed ${MUTED}`}
          >
            <li>The first puzzle is easy. Each right answer makes the next one harder.</li>
            <li>
              Pick a picture, then press Next. Once you move on, you can't go back to change it.
            </li>
            <li>
              Read along the rows, and in harder puzzles down the columns too. Look at one thing at
              a time: the shape, how many, the fill, the size, which way something turns, which
              lines come and go. In black and white pictures, check whether one is another turned,
              mirrored or with black and white swapped.
            </li>
            <li>
              Stuck? Pick your best guess and move on: a wrong answer only makes the next one
              easier.
            </li>
          </ol>
          <div className="mt-6 rounded-[14px] border border-border bg-card p-4">
            <p className={LABEL}>Example</p>
            <Matrix puzzle={example} filled={null} className={`mt-3 ${SMALL_WIDTH}`} />
            <details className="mt-4 text-sm">
              <summary className="cursor-pointer font-semibold">Show the answer</summary>
              <Choices puzzle={example} chosen={null} reveal className={`mt-3 ${SMALL_WIDTH}`} />
              <Explanation puzzle={example} className="mt-3" />
            </details>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- The test ---------- */

function Test({ run, setRun }: { run: Run; setRun: (r: Run) => void }) {
  const [confirming, setConfirming] = useState(false);
  /** The current puzzle's answer is on screen (it may be hidden again). */
  const [answerVisible, setAnswerVisible] = useState(false);
  const finishedRef = useRef(false);
  const now = useNow(run.timed);
  const index = run.items.length - 1;
  const item = run.items[index];
  const last = index === run.count - 1;
  /** No Show answer: anti-cheat is on, or the test is from a package. */
  const noHints = run.integrity.enabled || run.assigned;

  const monitor = useIntegrityMonitor({
    testName: "Matrigma",
    settings: run.integrity,
    active: run.finishedAt === null,
    questionIndex: index,
    questionLabel: `Puzzle ${index + 1}`,
    questionGroup: LEVEL_NAMES[item.puzzle.level],
  });

  const totalLeft = run.deadline === null ? null : run.deadline - now;
  const itemLeft = run.timed ? item.startedAt + ITEM_SECONDS * 1000 - now : null;
  const shownLeft = totalLeft === null || itemLeft === null ? null : Math.min(totalLeft, itemLeft);

  /** Close the current puzzle, then show the next one or end the test. */
  const advance = useCallback(
    ({ timedOut = false, end = false }: { timedOut?: boolean; end?: boolean } = {}) => {
      const t = Date.now();
      const items = [...run.items];
      items[index] = { ...item, timedOut: timedOut && item.chosen === null };
      setAnswerVisible(false);
      if (end || items.length >= run.count) {
        if (finishedRef.current) return;
        finishedRef.current = true;
        const outcomes = items.map((it, i) => ({
          index: i,
          label: `Puzzle ${i + 1}`,
          group: LEVEL_NAMES[it.puzzle.level],
          correct: isRight(it),
          unanswered: it.chosen === null,
        }));
        const integritySnapshot = run.integrity.enabled ? monitor.finalize(outcomes) : null;
        setRun({ ...run, items, finishedAt: t, integritySnapshot });
      } else {
        setRun({ ...run, items: [...items, nextItem(run.seed, items, t)] });
      }
    },
    [run, setRun, index, item, monitor],
  );

  // Time limits: a puzzle's minute moves the test on; the test's own time ends it.
  useEffect(() => {
    if (totalLeft !== null && totalLeft <= 0) advance({ timedOut: true, end: true });
    else if (itemLeft !== null && itemLeft <= 0) advance({ timedOut: true });
  }, [totalLeft, itemLeft, advance]);

  // Leaving the page by accident would lose the answers.
  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, []);

  // On a phone the choices sit below the grid: show the next grid from its top.
  const top = useRef<HTMLElement>(null);
  useEffect(() => {
    // 64 px: the sticky header.
    if (top.current && top.current.getBoundingClientRect().top < 64) {
      top.current.scrollIntoView({ block: "start" });
    }
  }, [index]);

  const choose = useCallback(
    (option: number) => {
      const items = [...run.items];
      items[index] = { ...item, chosen: option };
      setRun({ ...run, items });
    },
    [run, setRun, index, item],
  );

  const toggleAnswer = () => {
    if (noHints) return;
    if (!item.shown) {
      const items = [...run.items];
      items[index] = { ...item, shown: true };
      setRun({ ...run, items });
    }
    setAnswerVisible(!answerVisible);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (monitor.mouseOnly || monitor.shielded || confirming || e.ctrlKey || e.metaKey || e.altKey)
        return;
      if (e.target instanceof HTMLElement && e.target.closest("input, textarea, button")) {
        if (e.key === "Enter") return; // Enter on a button presses that button.
      }
      const k = e.key.toUpperCase();
      const option = Math.max(["1", "2", "3", "4", "5", "6"].indexOf(k), LETTERS.indexOf(k));
      if (option >= 0 && option < 6) {
        e.preventDefault();
        choose(option);
      } else if (e.key === "Enter" && item.chosen !== null) {
        e.preventDefault();
        advance();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [choose, advance, confirming, item.chosen, monitor.mouseOnly, monitor.shielded]);

  return (
    <section ref={top} className="mx-auto max-w-5xl scroll-mt-16 px-4 py-8 sm:px-6 sm:py-10">
      <IntegrityStatusBar monitor={monitor} />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-mono text-sm font-bold">
          Puzzle {index + 1} <span className="text-foreground/50">of {run.count}</span>
        </p>
        <div className="flex items-center gap-3">
          {shownLeft !== null && totalLeft !== null && (
            <p className="flex items-center gap-3 font-mono text-sm font-bold tabular-nums">
              <span
                role="timer"
                aria-label="Time left for this puzzle"
                className={`inline-flex items-center gap-1.5 rounded-[10px] border px-3 py-1.5 ${
                  shownLeft < 15_000
                    ? "border-[#e86fa6] text-[#c2185b] dark:text-[#ff8bbb]"
                    : "border-border"
                }`}
              >
                <Clock3 className="h-4 w-4" aria-hidden />
                {clock(shownLeft)}
              </span>
              <span
                className="font-sans font-normal text-foreground/60"
                aria-label="Time left in all"
              >
                {clock(totalLeft)} in all
              </span>
            </p>
          )}
          <button type="button" className={BTN_SECONDARY} onClick={() => setConfirming(true)}>
            End test
          </button>
        </div>
      </div>

      <IntegrityProtectedArea monitor={monitor}>
        <div className="mt-6 grid gap-8 md:grid-cols-2 md:items-start">
          <Matrix
            puzzle={item.puzzle}
            filled={answerVisible && !noHints ? item.puzzle.answer : item.chosen}
            protectedCanvas={run.integrity.enabled}
            className={`mx-auto ${TEST_WIDTH}`}
            label={`Puzzle ${index + 1}: three rows of three pictures, the last picture missing`}
          />
          <div className={`mx-auto w-full ${TEST_WIDTH}`}>
            <p className={`mb-3 text-sm ${MUTED}`}>Which picture completes the grid?</p>
            <Choices
              puzzle={item.puzzle}
              chosen={item.chosen}
              onChoose={choose}
              reveal={answerVisible && !noHints}
              protectedCanvas={run.integrity.enabled}
            />
            <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
              {!noHints ? (
                <button
                  type="button"
                  className={BTN_NAV}
                  onClick={toggleAnswer}
                  aria-pressed={answerVisible}
                  aria-describedby="matrigma-note"
                >
                  {answerVisible ? "Hide answer" : "Show answer"}
                </button>
              ) : (
                <span />
              )}
              <button
                type="button"
                className={`${BTN_PRIMARY} px-4`}
                onClick={() => advance()}
                disabled={item.chosen === null}
              >
                {last ? "Finish" : "Next"}
                <ArrowRight className="h-4 w-4" aria-hidden />
              </button>
            </div>
            {answerVisible && !noHints && (
              <Explanation
                puzzle={item.puzzle}
                className="mt-5 rounded-[12px] border border-emerald-600/40 bg-card px-4 py-3"
              />
            )}
            <p id="matrigma-note" className={`mt-3 text-xs ${MUTED}`}>
              {run.integrity.enabled ? (
                monitor.mouseOnly ? (
                  "Mouse / touch mode: keyboard shortcuts and answer hints are disabled. You can't go back to a puzzle."
                ) : (
                  "Anti-cheat mode: answer hints are disabled. You can't go back to a puzzle."
                )
              ) : (
                <>
                  <span className="hidden sm:inline">
                    Keys: 1–6 or A–F to choose, Enter for Next.{" "}
                  </span>
                  You can't go back to a puzzle. One whose answer you look at counts as wrong.
                </>
              )}
            </p>
          </div>
        </div>
      </IntegrityProtectedArea>

      <AlertDialog open={confirming} onOpenChange={setConfirming}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>End the test now?</AlertDialogTitle>
            <AlertDialogDescription>
              {`You are on puzzle ${index + 1} of ${run.count}. The results will cover the puzzles you have seen so far.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep going</AlertDialogCancel>
            <AlertDialogAction onClick={() => advance({ end: true })}>
              End and see results
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}

/* ---------- After the test ---------- */

function status(item: Item) {
  if (item.shown) return "Answer shown";
  if (item.timedOut) return "Time ran out";
  if (item.chosen === null) return "No answer";
  return isRight(item) ? "Right" : "Wrong";
}

function Results({
  run,
  onRestart,
  onChangeTime,
}: {
  run: Run;
  onRestart: () => void;
  onChangeTime: () => void;
}) {
  const [onlyMistakes, setOnlyMistakes] = useState(true);
  const items = run.items;
  const right = items.filter(isRight).length;
  const finishedAt = run.finishedAt ?? Date.now();
  const used =
    (run.deadline === null ? finishedAt : Math.min(finishedAt, run.deadline)) - run.startedAt;
  const outOfTime = run.deadline !== null && finishedAt >= run.deadline;
  const levels = items.map((i) => i.puzzle.level);
  const highest = Math.max(...levels) as Level;
  const shownCount = items.filter((i) => i.shown).length;
  const shown = items
    .map((item, i) => ({ item, i }))
    .filter(({ item }) => !onlyMistakes || !isRight(item));

  return (
    <section className="mx-auto max-w-5xl px-4 py-14 sm:px-6 sm:py-16">
      <p className={LABEL}>{outOfTime ? "Time is up" : "Test finished"}</p>
      <h1 className="mt-4 font-sans text-4xl font-semibold tracking-tight sm:text-5xl">
        {right} of {items.length} right
      </h1>
      <p className={`mt-3 text-lg ${MUTED}`}>
        In {clock(used)}
        {run.timed ? ` of ${TOTAL_MINUTES}:00` : " with no time limits"}.
        {items.length < run.count && ` You saw ${items.length} of ${run.count} puzzles.`}
        {shownCount > 0 &&
          ` You looked at the answer of ${shownCount} ${shownCount === 1 ? "puzzle" : "puzzles"}, which ${shownCount === 1 ? "counts" : "count"} as wrong.`}
      </p>

      <dl className="mt-8 grid max-w-2xl grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-3">
        <div className="border-t-2 border-foreground pt-3">
          <dt className="text-sm text-foreground/65">Hardest level reached</dt>
          <dd className="mt-1 font-mono text-xl font-bold">
            {LEVEL_NAMES[highest]}{" "}
            <span className="text-base text-foreground/55">
              {LEVELS.indexOf(highest) + 1}/{LEVELS.length}
            </span>
          </dd>
        </div>
        <div className="border-t-2 border-foreground pt-3">
          <dt className="text-sm text-foreground/65">Level at the end</dt>
          <dd className="mt-1 font-mono text-xl font-bold">
            {LEVEL_NAMES[levels[levels.length - 1]]}
          </dd>
        </div>
      </dl>

      <LevelPath items={items} />

      {run.integritySnapshot && (
        <IntegrityReportCard
          snapshot={run.integritySnapshot}
          scoreSummary={`${right} of ${items.length} right, highest level ${LEVEL_NAMES[highest]} (${clock(used)})`}
        />
      )}

      <p className={`mt-8 max-w-2xl text-sm leading-relaxed ${MUTED}`}>
        In an adaptive test the level you reach and keep says more than the count of right answers:
        once the puzzles match your level, you get about half of them wrong, which is how the test
        finds that level. This result is for your own practice and is not a Matrigma score.
      </p>

      <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
        <button type="button" onClick={onRestart} className={BTN_PRIMARY}>
          <RotateCcw className="h-4 w-4" aria-hidden />
          Take a new test
        </button>
        <button
          type="button"
          onClick={onChangeTime}
          className="text-sm font-semibold underline decoration-foreground/30 underline-offset-4 hover:decoration-foreground"
        >
          {run.timed ? "Change the time limits" : "Set time limits"}
        </button>
        <Link
          to="/aptitude"
          className="text-sm font-semibold underline decoration-foreground/30 underline-offset-4 hover:decoration-foreground"
        >
          All aptitude tests
        </Link>
      </div>

      <div className="mt-14 flex flex-wrap items-end justify-between gap-4 border-t border-border pt-8">
        <h2 className="font-sans text-2xl font-semibold tracking-tight">Go through the puzzles</h2>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={onlyMistakes}
            onChange={(e) => setOnlyMistakes(e.target.checked)}
            className="h-4 w-4 accent-[#e86fa6]"
          />
          Only the ones I missed
        </label>
      </div>
      {shown.length === 0 ? (
        <p className={`mt-6 ${MUTED}`}>Nothing missed. Every answer was right.</p>
      ) : (
        <ol className="mt-6 space-y-10">
          {shown.map(({ item, i }) => (
            <li key={i} className="grid gap-6 border-b border-border pb-10 md:grid-cols-2">
              <div>
                <p className="font-mono text-sm font-bold">
                  Puzzle {i + 1}
                  <span className="ml-3 font-sans font-normal text-foreground/60">
                    {LEVEL_NAMES[item.puzzle.level]} · {status(item)}
                  </span>
                </p>
                <Matrix
                  puzzle={item.puzzle}
                  filled={item.puzzle.answer}
                  className={`mt-3 ${SMALL_WIDTH}`}
                />
              </div>
              <div className="md:pt-8">
                <Choices puzzle={item.puzzle} chosen={item.chosen} reveal className={SMALL_WIDTH} />
                <Explanation puzzle={item.puzzle} className="mt-4" />
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

/** How the level went up and down: one bar a puzzle, as tall as its level, coloured by the answer. */
function LevelPath({ items }: { items: Item[] }) {
  return (
    <figure className="mt-10 max-w-2xl">
      <figcaption className="text-sm font-semibold">Level puzzle by puzzle</figcaption>
      <ol className="mt-3 flex h-28 items-end gap-1.5 border-b border-foreground/30 pb-px">
        {items.map((item, i) => {
          const step = LEVELS.indexOf(item.puzzle.level) + 1;
          const ok = isRight(item);
          return (
            <li
              key={i}
              className="flex h-full flex-1 flex-col justify-end"
              aria-label={`Puzzle ${i + 1}: ${LEVEL_NAMES[item.puzzle.level]}, ${status(item).toLowerCase()}`}
            >
              <div
                className={`rounded-t-[4px] ${ok ? "bg-emerald-600/80" : "bg-[#e86fa6]/70"}`}
                style={{ height: `${(step / LEVELS.length) * 100}%` }}
              />
            </li>
          );
        })}
      </ol>
      <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-xs text-foreground/65">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-[2px] bg-emerald-600/80" aria-hidden />
          Right: the next puzzle is harder
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-[2px] bg-[#e86fa6]/70" aria-hidden />
          Wrong, out of time or answer shown: the next is easier
        </span>
      </div>
    </figure>
  );
}
