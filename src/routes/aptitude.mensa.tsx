import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, Clock3, RotateCcw, X } from "lucide-react";
import { MarketingShell } from "@/components/MarketingShell";
import { PuzzleFigure } from "@/components/aptitude/PuzzleFigure";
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
  describeCell,
  LEVEL_NAMES,
  makePuzzle,
  makeRng,
  makeTest,
  TEST_LENGTH,
  TEST_MINUTES,
  type Level,
  type Puzzle,
} from "@/lib/reasoningTest";

const TITLE = "Mensa practice test — Talentloom Aptitude";
const DESCRIPTION =
  "Practise for the Mensa admission test with 45 picture puzzles, with a timer if you want one. Free, no sign-in, a new test every time.";

export const Route = createFileRoute("/aptitude/mensa")({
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
  component: PracticeTest,
});

const LABEL = "font-mono text-xs font-bold uppercase tracking-[0.12em] text-foreground/60";
const MUTED = "text-foreground/70";
const BTN_PRIMARY =
  "inline-flex items-center gap-2 rounded-[10px] border border-[#e86fa6] bg-primary px-5 py-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-[#ff8bbb] disabled:opacity-50";
const BTN_SECONDARY =
  "inline-flex items-center gap-2 rounded-[10px] border border-foreground/20 bg-card px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:border-foreground/50 disabled:opacity-40 disabled:hover:border-foreground/20";
/** The buttons under the choices: three must fit in a row in the narrow column. */
const BTN_NAV = BTN_SECONDARY.replace("px-4", "px-3").replace("gap-2", "gap-1.5");
const LETTERS = ["A", "B", "C", "D", "E", "F"];
/* The grid and the choices are laid out alike, so at the same width their
   pictures are the same size and sizes can be compared between them. */
const PICTURE_GRID = "grid w-full grid-cols-3 gap-2.5 sm:gap-3";
const PICTURE_BOX = "relative aspect-square rounded-[10px] border bg-card p-[12%]";
/** The width of a grid or a set of choices in the test, the example and the review. */
const TEST_WIDTH = "max-w-[22rem]";
const SMALL_WIDTH = "max-w-[17rem]";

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
};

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

  const start = () => {
    const now = Date.now();
    const minutes = timer.on ? parseMinutes(timer.minutes) : null;
    if (timer.on && minutes === null) return;
    setRun({
      puzzles: makeTest(Math.floor(Math.random() * 2 ** 31)),
      answers: Array(TEST_LENGTH).fill(null),
      shown: Array(TEST_LENGTH).fill(false),
      startedAt: now,
      minutes,
      deadline: minutes === null ? null : now + minutes * 60_000,
      finishedAt: null,
    });
    window.scrollTo({ top: 0 });
  };

  return (
    <MarketingShell plain>
      {!run ? (
        <Intro timer={timer} setTimer={setTimer} onStart={start} />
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
  onStart,
}: {
  timer: TimerChoice;
  setTimer: (t: TimerChoice) => void;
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
          <p className={`mt-8 ${LABEL}`}>Practice for the Mensa admission test</p>
          <h1 className="mt-4 font-sans text-4xl leading-[1.1] font-semibold tracking-tight sm:text-5xl">
            Mensa practice test
          </h1>
          <p className={`mt-5 text-lg leading-relaxed ${MUTED}`}>
            Mensa's admission test in Finland is a test of reasoning with pictures. Practise the
            same kind of puzzle here: each one is a grid of nine pictures with the last one missing.
            Find the rule along the rows and pick the picture that completes it.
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
            <li>Read along the rows. Each row follows the same rules.</li>
            <li>
              Look at one thing at a time: the shape, how many, the fill, the size, which way
              something turns, which lines are added or taken away.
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

function useNow(running: boolean) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => setNow(Date.now()), 500);
    return () => window.clearInterval(id);
  }, [running]);
  return now;
}

const clock = (ms: number) => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

function Test({ run, setRun }: { run: Run; setRun: (r: Run) => void }) {
  const [index, setIndex] = useState(0);
  const [confirming, setConfirming] = useState(false);
  /** Puzzles whose answer was shown and then hidden again. */
  const [hidden, setHidden] = useState<Set<number>>(() => new Set());
  const advance = useRef<number | undefined>(undefined);
  const now = useNow(run.deadline !== null);
  const left = run.deadline === null ? null : run.deadline - now;
  const puzzle = run.puzzles[index];
  const chosen = run.answers[index];
  const unanswered = run.answers.filter((a) => a === null).length;

  const finish = useCallback(() => setRun({ ...run, finishedAt: Date.now() }), [run, setRun]);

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

  const go = useCallback((i: number) => {
    window.clearTimeout(advance.current);
    setIndex(Math.min(TEST_LENGTH - 1, Math.max(0, i)));
  }, []);

  const choose = useCallback(
    (option: number) => {
      const answers = [...run.answers];
      answers[index] = option;
      setRun({ ...run, answers });
      window.clearTimeout(advance.current);
      // With the answer on screen, stay to read the explanation.
      if (index < TEST_LENGTH - 1 && !(run.shown[index] && !hidden.has(index)))
        advance.current = window.setTimeout(() => setIndex(index + 1), 250);
    },
    [run, setRun, index, hidden],
  );

  /* Showing an answer marks the puzzle as looked at for good (run.shown);
     hiding it again only takes it off the screen. */
  const revealed = run.shown[index] && !hidden.has(index);
  const toggleAnswer = () => {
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
      if (confirming || e.ctrlKey || e.metaKey || e.altKey) return;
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
  }, [choose, go, index, confirming]);

  return (
    <section ref={top} className="mx-auto max-w-5xl scroll-mt-16 px-4 py-8 sm:px-6 sm:py-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-mono text-sm font-bold">
          Puzzle {index + 1} <span className="text-foreground/50">of {TEST_LENGTH}</span>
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

      <div className="mt-6 grid gap-8 md:grid-cols-2 md:items-start">
        <Matrix
          puzzle={puzzle}
          filled={revealed ? puzzle.answer : chosen}
          className={`mx-auto ${TEST_WIDTH}`}
          label={`Puzzle ${index + 1}: three rows of three pictures, the last picture missing`}
        />
        <div className={`mx-auto w-full ${TEST_WIDTH}`}>
          <p className={`mb-3 text-sm ${MUTED}`}>Which picture completes the grid?</p>
          <Choices puzzle={puzzle} chosen={chosen} onChoose={choose} reveal={revealed} />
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
            <button
              type="button"
              className={BTN_NAV}
              onClick={toggleAnswer}
              aria-pressed={revealed}
              aria-describedby="show-answer-note"
            >
              {revealed ? "Hide answer" : "Show answer"}
            </button>
            {index < TEST_LENGTH - 1 ? (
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
            <span className="hidden sm:inline">Keys: 1–6 or A–F to choose, ← → to move. </span>A
            puzzle whose answer you look at doesn't count in the score.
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

      <AlertDialog open={confirming} onOpenChange={setConfirming}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Finish the test?</AlertDialogTitle>
            <AlertDialogDescription>
              {unanswered === 0
                ? "You have answered every puzzle. You can't change your answers after this."
                : `${unanswered} of ${TEST_LENGTH} puzzles have no answer yet${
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

/* ---------- Pictures ---------- */

/** The grid of nine; the missing picture shows the chosen answer, or a question mark. */
function Matrix({
  puzzle,
  filled,
  className = "",
  label,
}: {
  puzzle: Puzzle;
  filled: number | null;
  className?: string;
  label?: string;
}) {
  return (
    <div
      role="img"
      aria-label={label ?? "Three rows of three pictures, the last picture missing"}
      className={`${PICTURE_GRID} ${className}`}
    >
      {puzzle.cells.map((cell, i) => {
        const last = i === 8;
        return (
          <div
            key={i}
            className={`${PICTURE_BOX} ${last ? "border-dashed border-[#e86fa6] bg-primary/15" : "border-foreground/25"}`}
          >
            {!last ? (
              <PuzzleFigure cell={cell} className="h-full w-full" />
            ) : filled !== null ? (
              <PuzzleFigure cell={puzzle.options[filled]} className="h-full w-full" />
            ) : (
              <span className="grid h-full w-full place-items-center font-mono text-3xl font-bold text-foreground/40">
                ?
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}

/** The six choices. With `reveal`, marks the right one (and a wrong pick). */
function Choices({
  puzzle,
  chosen,
  onChoose,
  reveal = false,
  className = "",
}: {
  puzzle: Puzzle;
  chosen: number | null;
  onChoose?: (i: number) => void;
  reveal?: boolean;
  className?: string;
}) {
  return (
    <div className={`${PICTURE_GRID} ${className}`}>
      {puzzle.options.map((cell, i) => {
        const right = reveal && i === puzzle.answer;
        const wrongPick = reveal && i === chosen && chosen !== puzzle.answer;
        const picked = !reveal && i === chosen;
        const look = right
          ? "border-emerald-600 ring-2 ring-emerald-600/40"
          : wrongPick
            ? "border-[#c2185b] ring-2 ring-[#e86fa6]/50"
            : picked
              ? "border-[#e86fa6] bg-primary/20 ring-2 ring-[#e86fa6]"
              : "border-border";
        const body = (
          <>
            <span className="absolute top-1.5 left-2 font-mono text-xs font-bold text-foreground/55">
              {LETTERS[i]}
            </span>
            {right && (
              <Check
                className="absolute top-1.5 right-1.5 h-4 w-4 text-emerald-600"
                strokeWidth={3}
                aria-label="Right answer"
              />
            )}
            {wrongPick && (
              <X
                className="absolute top-1.5 right-1.5 h-4 w-4 text-[#c2185b]"
                strokeWidth={3}
                aria-label="Your answer"
              />
            )}
            <PuzzleFigure cell={cell} className="h-full w-full" />
          </>
        );
        const box = `${PICTURE_BOX} ${look}`;
        return onChoose ? (
          <button
            key={i}
            type="button"
            onClick={() => onChoose(i)}
            aria-pressed={picked}
            aria-label={`Choice ${LETTERS[i]}`}
            className={`${box} transition-colors hover:border-foreground/50`}
          >
            {body}
          </button>
        ) : (
          <div key={i} className={box}>
            {body}
          </div>
        );
      })}
    </div>
  );
}

/** Why the answer is right: the rules, and the picture they lead to. */
function Explanation({ puzzle, className = "" }: { puzzle: Puzzle; className?: string }) {
  const letter = LETTERS[puzzle.answer];
  return (
    <div className={`text-sm leading-relaxed ${className}`}>
      <p className="font-semibold">Why {letter} is right</p>
      <ul className={`mt-1 list-disc space-y-1 pl-5 ${MUTED}`}>
        {puzzle.rules.map((r) => (
          <li key={r}>{r}</li>
        ))}
      </ul>
      <p className="mt-2">
        So the missing picture has {describeCell(puzzle.options[puzzle.answer])}. Only {letter} has
        that; every other choice breaks at least one of the rules.
      </p>
    </div>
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
  const rightAt = run.puzzles.map((p, i) => !run.shown[i] && run.answers[i] === p.answer);
  const shownCount = run.shown.filter(Boolean).length;
  const score = rightAt.filter(Boolean).length;
  const finishedAt = run.finishedAt ?? Date.now();
  const used =
    (run.deadline === null ? finishedAt : Math.min(finishedAt, run.deadline)) - run.startedAt;
  const outOfTime = run.deadline !== null && finishedAt >= run.deadline;
  const levels = ([1, 2, 3, 4] as Level[]).map((level) => {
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
        {score} of {TEST_LENGTH} right
      </h1>
      <p className={`mt-3 text-lg ${MUTED}`}>
        In {clock(used)}
        {run.minutes === null ? " with no timer" : ` of ${run.minutes}:00`}.{" "}
        {run.answers.filter((a) => a === null).length} left unanswered.
        {shownCount > 0 &&
          ` You looked at the answer of ${shownCount} ${shownCount === 1 ? "puzzle" : "puzzles"}, which ${shownCount === 1 ? "doesn't" : "don't"} count.`}
      </p>

      <dl className="mt-8 grid max-w-2xl grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-4">
        {levels.map(({ level, total, right }) => (
          <div key={level} className="border-t-2 border-foreground pt-3">
            <dt className="text-sm text-foreground/65">{LEVEL_NAMES[level]}</dt>
            <dd className="mt-1 font-mono text-xl font-bold">
              {right}/{total}
            </dd>
          </div>
        ))}
      </dl>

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
