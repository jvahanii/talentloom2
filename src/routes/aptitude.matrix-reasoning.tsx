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
import { parseAssignmentSearch, pickSpread, type TestOutcome } from "@/lib/assessments";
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
import {
  LEVEL_NAMES,
  LEVELS,
  makePuzzle,
  makeRng,
  makeTest,
  TEST_LENGTH,
  TEST_MINUTES,
  type Puzzle,
} from "@/lib/reasoningTest";

const TITLE = "Matrix reasoning practice test — Talentloom Aptitude";
const DESCRIPTION =
  "Practise matrix reasoning, the picture puzzles of IQ tests such as Mensa's admission test, with 45 puzzles and a timer if you want one. Free, no sign-in, a new test every time.";

export const Route = createFileRoute("/aptitude/matrix-reasoning")({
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
  component: PracticeTest,
});

type Run = {
  puzzles: Puzzle[];
  answers: (number | null)[];
  /** The puzzles whose answer the visitor looked at during the test. */
  shown: boolean[];
  startedAt: number;
  /** The test's time limit in minutes, or null when there is no timer. */
  minutes: number | null;
  /** When the time runs out, or null when there is no timer. */
  deadline: number | null;
  finishedAt: number | null;
  integrity: IntegritySettings;
  integritySnapshot: IntegritySnapshot | null;
  /** From a test package: answers can't be shown, and the results are saved, not shown. */
  assigned: boolean;
};

const rightAnswers = (run: Run) =>
  run.puzzles.map((p, i) => !run.shown[i] && run.answers[i] === p.answer);

/** A finished test as a test package keeps it. */
function outcomeOf(run: Run): TestOutcome {
  const rightAt = rightAnswers(run);
  const finishedAt = run.finishedAt ?? Date.now();
  return {
    score: rightAt.filter(Boolean).length,
    total: run.puzzles.length,
    answered: run.answers.filter((a) => a !== null).length,
    usedMs:
      (run.deadline === null ? finishedAt : Math.min(finishedAt, run.deadline)) - run.startedAt,
    outOfTime: run.deadline !== null && finishedAt >= run.deadline,
    details: {
      byGroup: LEVELS.map((level) => {
        const mine = run.puzzles.map((p, i) => ({ p, i })).filter(({ p }) => p.level === level);
        return {
          group: LEVEL_NAMES[level],
          right: mine.filter(({ i }) => rightAt[i]).length,
          total: mine.length,
        };
      }).filter((g) => g.total > 0),
    },
    integrity: outcomeIntegrity(run.integritySnapshot),
  };
}

/** The timer the visitor chose before the test: off, or a whole number of minutes. */
type TimerChoice = { on: boolean; minutes: string };
const MAX_MINUTES = 180;

/** The minutes as a whole number from 1 to MAX_MINUTES, or null if that isn't what was typed. */
function parseMinutes(text: string): number | null {
  if (!/^\d+$/.test(text.trim())) return null;
  const n = Number(text.trim());
  return n >= 1 && n <= MAX_MINUTES ? n : null;
}

function PracticeTest() {
  const [run, setRun] = useState<Run | null>(null);
  const [timer, setTimer] = useState<TimerChoice>({ on: false, minutes: String(TEST_MINUTES) });
  const [integrity, setIntegrity] = useState<IntegritySettings>(DEFAULT_INTEGRITY_SETTINGS);

  const assignment = useAssignment("matrix-reasoning", Route.useSearch());

  const begin = (
    minutes: number | null,
    settings: IntegritySettings,
    count: number,
    assigned: boolean,
  ) => {
    const now = Date.now();
    if (settings.enabled && settings.requireFullscreen) {
      void requestTestFullscreen();
    }
    const puzzles = pickSpread(makeTest(Math.floor(Math.random() * 2 ** 31)), count);
    setRun({
      puzzles,
      answers: Array(puzzles.length).fill(null),
      shown: Array(puzzles.length).fill(false),
      startedAt: now,
      minutes,
      deadline: minutes === null ? null : now + minutes * 60_000,
      finishedAt: null,
      integrity: settings,
      integritySnapshot: null,
      assigned,
    });
    window.scrollTo({ top: 0 });
  };
  const start = () => {
    const minutes = timer.on ? parseMinutes(timer.minutes) : null;
    if (timer.on && minutes === null) return;
    begin(minutes, integrity, TEST_LENGTH, false);
  };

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
          timer={timer}
          setTimer={setTimer}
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
          onChangeTimer={() => {
            setRun(null);
            window.scrollTo({ top: 0 });
          }}
        />
      )}
    </MarketingShell>
  );
}

/* ---------- Before the test ---------- */

function TimerSetting({
  timer,
  setTimer,
}: {
  timer: TimerChoice;
  setTimer: (t: TimerChoice) => void;
}) {
  const invalid = timer.on && parseMinutes(timer.minutes) === null;
  return (
    <fieldset className="mt-8 rounded-[12px] border border-border bg-card px-4 py-4">
      <legend className="px-1 text-sm font-semibold">Timer</legend>
      <label className="flex items-center gap-2 text-[0.95rem]">
        <input
          type="checkbox"
          checked={timer.on}
          onChange={(e) => setTimer({ ...timer, on: e.target.checked })}
          className="h-4 w-4 accent-[#e86fa6]"
        />
        Use a timer
      </label>
      {timer.on ? (
        <div className="mt-3 pl-6">
          <div className="flex items-center gap-2">
            <input
              id="timer-minutes"
              type="number"
              inputMode="numeric"
              min={1}
              max={MAX_MINUTES}
              step={1}
              value={timer.minutes}
              onChange={(e) => setTimer({ ...timer, minutes: e.target.value })}
              aria-invalid={invalid}
              aria-describedby="timer-help"
              className={`w-20 rounded-[8px] border bg-background px-2.5 py-1.5 font-mono text-sm tabular-nums ${
                invalid ? "border-[#c2185b]" : "border-foreground/25"
              }`}
            />
            <label htmlFor="timer-minutes" className="text-[0.95rem]">
              minutes
            </label>
          </div>
          <p
            id="timer-help"
            className={`mt-2 text-sm ${invalid ? "text-[#c2185b] dark:text-[#ff8bbb]" : MUTED}`}
          >
            {invalid
              ? `Give the time in whole minutes, from 1 to ${MAX_MINUTES}.`
              : `The timer counts down from this and ends the test at zero. Mensa's test is reported to give ${TEST_MINUTES} minutes for ${TEST_LENGTH} puzzles.`}
          </p>
        </div>
      ) : (
        <p className={`mt-2 pl-6 text-sm ${MUTED}`}>
          No timer: take as long as you like. The results show how long you took.
        </p>
      )}
    </fieldset>
  );
}

function Intro({
  timer,
  setTimer,
  integrity,
  setIntegrity,
  onStart,
}: {
  timer: TimerChoice;
  setTimer: (t: TimerChoice) => void;
  integrity: IntegritySettings;
  setIntegrity: (next: IntegritySettings) => void;
  onStart: () => void;
}) {
  // A fixed example, the same on the server and in the browser.
  const example = useMemo(() => makePuzzle(makeRng(20261217), 1), []);
  const minutes = timer.on ? parseMinutes(timer.minutes) : null;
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
          <p className={`mt-8 ${LABEL}`}>Picture reasoning</p>
          <h1 className="mt-4 font-sans text-4xl leading-[1.1] font-semibold tracking-tight sm:text-5xl">
            Matrix reasoning practice test
          </h1>
          <p className={`mt-5 text-lg leading-relaxed ${MUTED}`}>
            Matrix puzzles are a classic of reasoning and IQ tests, Mensa's admission test in
            Finland among them. Each one is a grid of nine pictures with the last one missing. Find
            the rules along the rows and down the columns and pick the picture that completes it.
          </p>
          <ul className="mt-6 grid gap-2 text-[0.95rem] sm:grid-cols-2">
            {[
              `${TEST_LENGTH} puzzles, easiest first`,
              "A timer if you want one",
              "Six choices in each puzzle",
              "No sign-in, nothing saved",
            ].map((t) => (
              <li key={t} className="flex items-center gap-2">
                <Check className="h-4 w-4 shrink-0 text-[#e86fa6]" strokeWidth={3} aria-hidden />
                {t}
              </li>
            ))}
          </ul>
          <TimerSetting timer={timer} setTimer={setTimer} />
          <AntiCheatSetting settings={integrity} setSettings={setIntegrity} hasVisualPuzzles />
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-4">
            <button
              type="button"
              onClick={onStart}
              disabled={timer.on && minutes === null}
              className={BTN_PRIMARY}
            >
              Start the test
              <ArrowRight className="h-4 w-4" aria-hidden />
            </button>
            {minutes !== null && (
              <span className={`text-sm ${MUTED}`}>
                The {minutes}-minute timer starts when you press it.
              </span>
            )}
          </div>
          <p
            className={`mt-8 rounded-[12px] border border-border bg-card px-4 py-3 text-sm leading-relaxed ${MUTED}`}
          >
            Talentloom has no connection to Mensa. The puzzles are made by Talentloom for practice
            and are not questions from Mensa's test. Your score here is not an IQ: these puzzles
            have not been tried on a large group of people, which an IQ needs. For the real test,
            its dates and Mensa's own online test, see{" "}
            <a
              href="https://www.mensa.fi/"
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-foreground underline underline-offset-4"
            >
              mensa.fi
            </a>
            .
          </p>
        </div>

        <div className="lg:col-span-5">
          <h2 className="font-sans text-xl font-semibold tracking-tight">How to solve them</h2>
          <ol
            className={`mt-3 list-decimal space-y-2 pl-5 text-[0.95rem] leading-relaxed ${MUTED}`}
          >
            <li>
              Read along the rows. Each row follows the same rules. In the hardest puzzles, read
              down the columns too: some rules go that way.
            </li>
            <li>
              Look at one thing at a time: the shape, how many, the fill, the size, which way
              something turns, which lines are added or taken away. In black and white pictures,
              check whether one is another turned, mirrored or with black and white swapped.
            </li>
            <li>Work out what the missing picture must be, then find it among the choices.</li>
            <li>Stuck? Skip it and come back. Every puzzle counts the same.</li>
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
  const [index, setIndex] = useState(0);
  const [confirming, setConfirming] = useState(false);
  /** Puzzles whose answer was shown and then hidden again. */
  const [hidden, setHidden] = useState<Set<number>>(() => new Set());
  const advance = useRef<number | undefined>(undefined);
  const finishedRef = useRef(false);
  const now = useNow(run.deadline !== null);
  const left = run.deadline === null ? null : run.deadline - now;
  const puzzle = run.puzzles[index];
  const chosen = run.answers[index];
  const unanswered = run.answers.filter((a) => a === null).length;
  const total = run.puzzles.length;
  /** No Show answer: anti-cheat is on, or the test is from a package. */
  const noHints = run.integrity.enabled || run.assigned;

  const monitor = useIntegrityMonitor({
    testName: "Matrix reasoning",
    settings: run.integrity,
    active: run.finishedAt === null,
    questionIndex: index,
    questionLabel: `Puzzle ${index + 1}`,
    questionGroup: LEVEL_NAMES[puzzle.level],
  });

  const finish = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    const outcomes = run.puzzles.map((p, i) => ({
      index: i,
      label: `Puzzle ${i + 1}`,
      group: LEVEL_NAMES[p.level],
      correct: !run.shown[i] && run.answers[i] === p.answer,
      unanswered: run.answers[i] === null,
    }));
    const integritySnapshot = run.integrity.enabled ? monitor.finalize(outcomes) : null;
    setRun({ ...run, finishedAt: Date.now(), integritySnapshot });
  }, [run, setRun, monitor]);

  useEffect(() => {
    if (left !== null && left <= 0) finish();
  }, [left, finish]);

  // Leaving the page by accident would lose the answers.
  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, []);

  useEffect(() => () => window.clearTimeout(advance.current), []);

  // On a phone the choices sit below the grid: show the next grid from its top.
  const top = useRef<HTMLElement>(null);
  useEffect(() => {
    // 64 px: the sticky header.
    if (top.current && top.current.getBoundingClientRect().top < 64) {
      top.current.scrollIntoView({ block: "start" });
    }
  }, [index]);

  const go = useCallback(
    (i: number) => {
      window.clearTimeout(advance.current);
      setIndex(Math.min(total - 1, Math.max(0, i)));
    },
    [total],
  );

  const choose = useCallback(
    (option: number) => {
      const answers = [...run.answers];
      answers[index] = option;
      setRun({ ...run, answers });
      window.clearTimeout(advance.current);
      // With the answer on screen, stay to read the explanation.
      if (index < total - 1 && !(run.shown[index] && !hidden.has(index)))
        advance.current = window.setTimeout(() => setIndex(index + 1), 250);
    },
    [run, setRun, index, hidden, total],
  );

  /* Showing an answer marks the puzzle as looked at for good (run.shown);
     hiding it again only takes it off the screen. */
  const revealed = !noHints && run.shown[index] && !hidden.has(index);
  const toggleAnswer = () => {
    if (noHints) return;
    window.clearTimeout(advance.current);
    const rest = new Set(hidden);
    if (revealed) rest.add(index);
    else rest.delete(index);
    setHidden(rest);
    if (!run.shown[index]) {
      const shown = [...run.shown];
      shown[index] = true;
      setRun({ ...run, shown });
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (monitor.mouseOnly || monitor.shielded || confirming || e.ctrlKey || e.metaKey || e.altKey)
        return;
      if (e.target instanceof HTMLElement && e.target.closest("input, textarea")) return;
      const k = e.key.toUpperCase();
      const option = Math.max(["1", "2", "3", "4", "5", "6"].indexOf(k), LETTERS.indexOf(k));
      if (option >= 0 && option < 6) {
        e.preventDefault();
        choose(option);
      } else if (e.key === "ArrowRight") go(index + 1);
      else if (e.key === "ArrowLeft") go(index - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [choose, go, index, confirming, monitor.mouseOnly, monitor.shielded]);

  return (
    <section ref={top} className="mx-auto max-w-5xl scroll-mt-16 px-4 py-8 sm:px-6 sm:py-10">
      <IntegrityStatusBar monitor={monitor} />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-mono text-sm font-bold">
          Puzzle {index + 1} <span className="text-foreground/50">of {total}</span>
          <span className="ml-3 font-sans font-normal text-foreground/60">
            {LEVEL_NAMES[puzzle.level]}
          </span>
        </p>
        <div className="flex items-center gap-3">
          {left !== null && (
            <p
              role="timer"
              aria-label="Time left"
              className={`inline-flex items-center gap-1.5 rounded-[10px] border px-3 py-1.5 font-mono text-sm font-bold tabular-nums ${
                left < 60_000
                  ? "border-[#e86fa6] text-[#c2185b] dark:text-[#ff8bbb]"
                  : "border-border"
              }`}
            >
              <Clock3 className="h-4 w-4" aria-hidden />
              {clock(left)}
            </p>
          )}
          <button type="button" className={BTN_SECONDARY} onClick={() => setConfirming(true)}>
            Finish
          </button>
        </div>
      </div>

      <IntegrityProtectedArea monitor={monitor}>
        <div className="mt-6 grid gap-8 md:grid-cols-2 md:items-start">
          <Matrix
            puzzle={puzzle}
            filled={revealed ? puzzle.answer : chosen}
            protectedCanvas={run.integrity.enabled}
            className={`mx-auto ${TEST_WIDTH}`}
            label={`Puzzle ${index + 1}: three rows of three pictures, the last picture missing`}
          />
          <div className={`mx-auto w-full ${TEST_WIDTH}`}>
            <p className={`mb-3 text-sm ${MUTED}`}>Which picture completes the grid?</p>
            <Choices
              puzzle={puzzle}
              chosen={chosen}
              onChoose={choose}
              reveal={revealed}
              protectedCanvas={run.integrity.enabled}
            />
            <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                className={BTN_NAV}
                onClick={() => go(index - 1)}
                disabled={index === 0}
              >
                <ArrowLeft className="h-4 w-4" aria-hidden />
                Previous
              </button>
              {!noHints && (
                <button
                  type="button"
                  className={BTN_NAV}
                  onClick={toggleAnswer}
                  aria-pressed={revealed}
                  aria-describedby="show-answer-note"
                >
                  {revealed ? "Hide answer" : "Show answer"}
                </button>
              )}
              {index < total - 1 ? (
                <button type="button" className={BTN_NAV} onClick={() => go(index + 1)}>
                  {chosen === null ? "Skip" : "Next"}
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </button>
              ) : (
                <button
                  type="button"
                  className={`${BTN_PRIMARY} px-3`}
                  onClick={() => setConfirming(true)}
                >
                  Finish
                </button>
              )}
            </div>
            {revealed && (
              <Explanation
                puzzle={puzzle}
                className="mt-5 rounded-[12px] border border-emerald-600/40 bg-card px-4 py-3"
              />
            )}
            <p id="show-answer-note" className={`mt-3 text-xs ${MUTED}`}>
              {run.integrity.enabled ? (
                monitor.mouseOnly ? (
                  "Mouse / touch mode: keyboard shortcuts and answer hints are disabled."
                ) : (
                  "Anti-cheat mode: answer hints are disabled during the test."
                )
              ) : (
                <>
                  <span className="hidden sm:inline">
                    Keys: 1–6 or A–F to choose, ← → to move.{" "}
                  </span>
                  {!noHints && "A puzzle whose answer you look at doesn't count in the score."}
                </>
              )}
            </p>
          </div>
        </div>

        <nav aria-label="All puzzles" className="mt-10 border-t border-border pt-5">
          <ol className="flex flex-wrap gap-1.5">
            {run.puzzles.map((_, i) => {
              const answered = run.answers[i] !== null;
              return (
                <li key={i}>
                  <button
                    type="button"
                    onClick={() => go(i)}
                    aria-current={i === index ? "step" : undefined}
                    aria-label={`Puzzle ${i + 1}${answered ? ", answered" : ""}`}
                    className={`h-8 w-8 rounded-[8px] border font-mono text-xs font-bold transition-colors ${
                      answered
                        ? "border-foreground/60 bg-foreground/80 text-background"
                        : "border-border bg-card text-foreground/70 hover:border-foreground/50"
                    } ${i === index ? "ring-2 ring-[#e86fa6] ring-offset-2 ring-offset-background" : ""}`}
                  >
                    {i + 1}
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>
      </IntegrityProtectedArea>

      <AlertDialog open={confirming} onOpenChange={setConfirming}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Finish the test?</AlertDialogTitle>
            <AlertDialogDescription>
              {unanswered === 0
                ? "You have answered every puzzle. You can't change your answers after this."
                : `${unanswered} of ${total} puzzles have no answer yet${
                    left === null ? "" : `, and ${clock(left)} is left`
                  }. You can't change your answers after this.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep going</AlertDialogCancel>
            <AlertDialogAction onClick={finish}>Finish and see results</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}

/* ---------- After the test ---------- */

function Results({
  run,
  onRestart,
  onChangeTimer,
}: {
  run: Run;
  onRestart: () => void;
  onChangeTimer: () => void;
}) {
  const [onlyMistakes, setOnlyMistakes] = useState(true);
  // A puzzle whose answer was looked at doesn't count, whatever was chosen.
  const rightAt = rightAnswers(run);
  const shownCount = run.shown.filter(Boolean).length;
  const score = rightAt.filter(Boolean).length;
  const finishedAt = run.finishedAt ?? Date.now();
  const used =
    (run.deadline === null ? finishedAt : Math.min(finishedAt, run.deadline)) - run.startedAt;
  const outOfTime = run.deadline !== null && finishedAt >= run.deadline;
  const levels = LEVELS.map((level) => {
    const items = run.puzzles.map((p, i) => ({ p, i })).filter(({ p }) => p.level === level);
    return { level, total: items.length, right: items.filter(({ i }) => rightAt[i]).length };
  });
  const shown = run.puzzles
    .map((p, i) => ({ p, i }))
    .filter(({ i }) => !onlyMistakes || !rightAt[i]);

  return (
    <section className="mx-auto max-w-5xl px-4 py-14 sm:px-6 sm:py-16">
      <p className={LABEL}>{outOfTime ? "Time is up" : "Test finished"}</p>
      <h1 className="mt-4 font-sans text-4xl font-semibold tracking-tight sm:text-5xl">
        {score} of {run.puzzles.length} right
      </h1>
      <p className={`mt-3 text-lg ${MUTED}`}>
        In {clock(used)}
        {run.minutes === null ? " with no timer" : ` of ${run.minutes}:00`}.{" "}
        {run.answers.filter((a) => a === null).length} left unanswered.
        {shownCount > 0 &&
          ` You looked at the answer of ${shownCount} ${shownCount === 1 ? "puzzle" : "puzzles"}, which ${shownCount === 1 ? "doesn't" : "don't"} count.`}
      </p>

      <dl className="mt-8 grid max-w-2xl grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-5">
        {levels.map(({ level, total, right }) => (
          <div key={level} className="border-t-2 border-foreground pt-3">
            <dt className="text-sm text-foreground/65">{LEVEL_NAMES[level]}</dt>
            <dd className="mt-1 font-mono text-xl font-bold">
              {right}/{total}
            </dd>
          </div>
        ))}
      </dl>

      {run.integritySnapshot && (
        <IntegrityReportCard
          snapshot={run.integritySnapshot}
          scoreSummary={`${score} of ${run.puzzles.length} right (${clock(used)})`}
        />
      )}

      <p className={`mt-8 max-w-2xl text-sm leading-relaxed ${MUTED}`}>
        This score is for your own practice and is not an IQ. The real test weighs puzzles by
        difficulty and compares you with a large group of people; this one does neither. Watch how
        far you get in the time and which kinds of puzzle you miss, and practise those.
      </p>

      <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
        <button type="button" onClick={onRestart} className={BTN_PRIMARY}>
          <RotateCcw className="h-4 w-4" aria-hidden />
          Take a new test
        </button>
        <button
          type="button"
          onClick={onChangeTimer}
          className="text-sm font-semibold underline decoration-foreground/30 underline-offset-4 hover:decoration-foreground"
        >
          {run.minutes === null ? "Set a timer" : "Change the timer"}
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
          {shown.map(({ p, i }) => (
            <li key={i} className="grid gap-6 border-b border-border pb-10 md:grid-cols-2">
              <div>
                <p className="font-mono text-sm font-bold">
                  Puzzle {i + 1}
                  <span className="ml-3 font-sans font-normal text-foreground/60">
                    {LEVEL_NAMES[p.level]} ·{" "}
                    {run.shown[i]
                      ? "Answer shown"
                      : rightAt[i]
                        ? "Right"
                        : run.answers[i] === null
                          ? "No answer"
                          : "Wrong"}
                  </span>
                </p>
                <Matrix puzzle={p} filled={p.answer} className={`mt-3 ${SMALL_WIDTH}`} />
              </div>
              <div className="md:pt-8">
                <Choices puzzle={p} chosen={run.answers[i]} reveal className={SMALL_WIDTH} />
                <Explanation puzzle={p} className="mt-4" />
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
