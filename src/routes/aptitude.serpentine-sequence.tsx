import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Clock3, RotateCcw } from "lucide-react";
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
  LABEL,
  MUTED,
} from "@/components/aptitude/PuzzleParts";
import { BackLink, Facts, StartRow } from "@/components/aptitude/IntroParts";
import { TimerSetting } from "@/components/aptitude/TimerSetting";
import { clock, parseMinutes, useNow, type TimerChoice } from "@/components/aptitude/timing";
import {
  BeadPicture,
  SerpentineBoard,
  SerpentineChoices,
  OPTION_LETTERS,
} from "@/components/aptitude/SerpentineBoard";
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
  describeBead,
  SERPENTINE_DEFAULT_LENGTH,
  SERPENTINE_LEVEL_NAMES,
  SERPENTINE_LEVELS,
  SERPENTINE_MAX,
  SERPENTINE_MIN,
  SERPENTINE_SUGGESTED,
  makeSerpentine,
  makeSerpentineTest,
  minutesFor,
  OPTION_COUNT,
  type SerpentinePuzzle,
} from "@/lib/serpentineSequence";
import { makeRng } from "@/lib/reasoningTest";

const TITLE = "Serpentine sequence puzzle practice test — Talentloom Aptitude";
const DESCRIPTION =
  "Practise serpentine sequence puzzles, the winding rows of figures in aptitude tests: find how shape, colour, size and dot repeat, and pick the missing figures. Free, no sign-in.";

export const Route = createFileRoute("/aptitude/serpentine-sequence")({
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
  component: SerpentineTest,
});

/** For each puzzle, the choice picked for each gap. */
type Answers = (number | null)[][];

type Run = {
  key: number;
  puzzles: SerpentinePuzzle[];
  minutes: number | null;
  integrity: IntegritySettings;
  /** From a test package: answers can't be shown, and the results are saved, not shown. */
  assigned: boolean;
};

const isRight = (p: SerpentinePuzzle, picked: (number | null)[]) =>
  p.answer.every((a, k) => picked[k] === a);
const isEmpty = (picked: (number | null)[]) => picked.every((o) => o === null);
const boardLabel = (p: SerpentinePuzzle, n: number) =>
  `Puzzle ${n}: a winding row of ${p.shown.length} figures, ${
    p.missing.length === 1 ? "the next one missing" : "the next two missing"
  }`;

function SerpentineTest() {
  const [countText, setCountText] = useState(String(SERPENTINE_DEFAULT_LENGTH));
  const count = parseCount(countText);
  const [timer, setTimer] = useState<TimerChoice>({
    on: false,
    minutes: String(minutesFor(SERPENTINE_DEFAULT_LENGTH)),
  });
  // The suggested time follows the length, unless the visitor typed a time of their own.
  const changeCount = (text: string) => {
    const before = parseCount(countText);
    const after = parseCount(text);
    if (after !== null && (before === null || timer.minutes === String(minutesFor(before))))
      setTimer({ ...timer, minutes: String(minutesFor(after)) });
    setCountText(text);
  };
  const [integrity, setIntegrity] = useState<IntegritySettings>(DEFAULT_INTEGRITY_SETTINGS);
  const [run, setRun] = useState<Run | null>(null);

  const assignment = useAssignment("serpentine-sequence", Route.useSearch());

  const begin = (
    minutes: number | null,
    settings: IntegritySettings,
    length: number,
    assigned: boolean,
  ) => {
    if (settings.enabled && settings.requireFullscreen) void requestTestFullscreen();
    const seed = Math.floor(Math.random() * 2 ** 31);
    setRun({
      key: seed,
      puzzles: makeSerpentineTest(seed, length),
      minutes,
      integrity: { ...settings },
      assigned,
    });
    window.scrollTo({ top: 0 });
  };
  const start = () => {
    const minutes = timer.on ? parseMinutes(timer.minutes) : null;
    if ((timer.on && minutes === null) || count === null) return;
    begin(minutes, integrity, count, false);
  };

  if (assignment.active) {
    return (
      <AssignedShell assignment={assignment}>
        {run ? (
          <Session
            key={run.key}
            run={run}
            onRestart={() => undefined}
            onChangeTimer={() => undefined}
            assignedDone={(outcome) => <AssignedDone assignment={assignment} outcome={outcome} />}
          />
        ) : (
          <AssignedIntro
            assignment={assignment}
            onStart={(c) => begin(c.minutes, c.integrity, c.count, true)}
          />
        )}
      </AssignedShell>
    );
  }

  return (
    <MarketingShell plain appMenu>
      {run ? (
        <Session
          key={run.key}
          run={run}
          onRestart={start}
          onChangeTimer={() => {
            setRun(null);
            window.scrollTo({ top: 0 });
          }}
        />
      ) : (
        <Intro
          countText={countText}
          setCountText={changeCount}
          count={count}
          timer={timer}
          setTimer={setTimer}
          integrity={integrity}
          setIntegrity={setIntegrity}
          onStart={start}
        />
      )}
    </MarketingShell>
  );
}

/* ---------- Before the test ---------- */

/** The number of puzzles typed, if it is a whole number in range. */
function parseCount(text: string): number | null {
  if (!/^\d+$/.test(text.trim())) return null;
  const n = Number(text.trim());
  return n >= SERPENTINE_MIN && n <= SERPENTINE_MAX ? n : null;
}

function LengthSetting({
  countText,
  setCountText,
  count,
}: {
  countText: string;
  setCountText: (text: string) => void;
  count: number | null;
}) {
  return (
    <fieldset className="mt-8 rounded-[12px] border border-border bg-card px-4 py-4">
      <legend className="px-1 text-sm font-semibold">How many puzzles</legend>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <input
          type="number"
          inputMode="numeric"
          min={SERPENTINE_MIN}
          max={SERPENTINE_MAX}
          step={1}
          value={countText}
          onChange={(e) => setCountText(e.target.value)}
          aria-label={`Number of puzzles, ${SERPENTINE_MIN} to ${SERPENTINE_MAX}`}
          aria-invalid={count === null}
          aria-describedby="count-note"
          className={`w-20 rounded-[8px] border bg-background px-2.5 py-1.5 font-mono text-sm tabular-nums ${
            count === null ? "border-[#c2185b]" : "border-foreground/25"
          }`}
        />
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Quick choices">
          {SERPENTINE_SUGGESTED.map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setCountText(String(n))}
              aria-pressed={count === n}
              className={`rounded-[8px] border px-2.5 py-1 font-mono text-sm font-bold transition-colors ${
                count === n
                  ? "border-[#e86fa6] bg-primary/20"
                  : "border-border hover:border-foreground/50"
              }`}
            >
              {n}
            </button>
          ))}
        </div>
      </div>
      <p
        id="count-note"
        className={`mt-2 text-sm ${count === null ? "text-[#c2185b] dark:text-[#ff8bbb]" : MUTED}`}
      >
        {count === null
          ? `Give a whole number from ${SERPENTINE_MIN} to ${SERPENTINE_MAX}.`
          : "Easiest first, then harder: a fifth easy, a fifth of the hardest kind. Every test is new."}
      </p>
    </fieldset>
  );
}

/** A fixed example with two gaps, the same on the server and in the browser. */
function examplePuzzle(): SerpentinePuzzle {
  for (let seed = 20261218; ; seed++) {
    const p = makeSerpentine(makeRng(seed), 2);
    if (p.missing.length === 2) return p;
  }
}

function Intro({
  countText,
  setCountText,
  count,
  timer,
  setTimer,
  integrity,
  setIntegrity,
  onStart,
}: {
  countText: string;
  setCountText: (text: string) => void;
  count: number | null;
  timer: TimerChoice;
  setTimer: (t: TimerChoice) => void;
  integrity: IntegritySettings;
  setIntegrity: (next: IntegritySettings) => void;
  onStart: () => void;
}) {
  const example = useMemo(examplePuzzle, []);
  const minutes = timer.on ? parseMinutes(timer.minutes) : null;
  return (
    <section className="mx-auto max-w-5xl px-4 py-14 sm:px-6 sm:py-20">
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-7">
          <BackLink />
          <p className={`mt-8 ${LABEL}`}>Winding rows</p>
          <h1 className="mt-4 font-sans text-4xl leading-[1.1] font-semibold tracking-tight sm:text-5xl">
            Serpentine sequence puzzle practice test
          </h1>
          <p className={`mt-5 text-lg leading-relaxed ${MUTED}`}>
            A serpentine sequence is a row of figures that winds across the page. The shape, the
            colour, the size and a dot in the middle each follow a rule of their own: they repeat,
            come in runs, go there and back, grow a run at a time, or go with another feature. Work
            out every rule and pick the figure, or the two, that come next.
          </p>
          <Facts
            facts={[
              `${SERPENTINE_MIN} to ${SERPENTINE_MAX} puzzles, your choice`,
              `${OPTION_COUNT} choices for each gap`,
              "Six kinds of rule, mixed",
              "Every answer explained",
            ]}
          />
          <LengthSetting countText={countText} setCountText={setCountText} count={count} />
          <TimerSetting
            timer={timer}
            setTimer={setTimer}
            hint={
              count === null
                ? "About a minute a puzzle."
                : `About a minute a puzzle: ${minutesFor(count)} minutes for ${count}.`
            }
          />
          <AntiCheatSetting settings={integrity} setSettings={setIntegrity} hasVisualPuzzles />
          <StartRow
            onStart={onStart}
            disabled={(timer.on && minutes === null) || count === null}
            minutes={minutes}
          />
          <p
            className={`mt-8 rounded-[12px] border border-border bg-card px-4 py-3 text-sm leading-relaxed ${MUTED}`}
          >
            The puzzles are made by Talentloom for practice, in the format of the winding rows in
            Finnish aptitude tests. They are not questions from any real test, and the score is not
            an IQ.
          </p>
        </div>

        <div className="lg:col-span-5">
          <h2 className="font-sans text-xl font-semibold tracking-tight">How to solve them</h2>
          <ol
            className={`mt-3 list-decimal space-y-2 pl-5 text-[0.95rem] leading-relaxed ${MUTED}`}
          >
            <li>
              Follow the line from where it comes in: left to right, then right to left on the next
              line, and so on.
            </li>
            <li>
              Look at one feature at a time: shape, colour, size, dot. Does it repeat, come in runs,
              go there and back, grow by one each time, or change together with another feature?
            </li>
            <li>
              Carry each rule on into the gap. Then put the features together and find that figure
              among the choices.
            </li>
            <li>With two gaps, pick one for each. Both must be right.</li>
          </ol>
          <div className="mt-6 rounded-[14px] border border-border bg-card p-4">
            <p className={LABEL}>Example</p>
            <SerpentineBoard
              puzzle={example}
              filled={[null, null]}
              label="Example: a winding row with the next two figures missing"
              className="mt-3"
            />
            <details className="mt-4 text-sm">
              <summary className="cursor-pointer font-semibold">Show the answer</summary>
              <SerpentineChoices puzzle={example} picked={[]} reveal className="mt-3" />
              <Explanation puzzle={example} className="mt-3" />
            </details>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- The test and its results ---------- */

function Session({
  run,
  onRestart,
  onChangeTimer,
  assignedDone,
}: {
  run: Run;
  onRestart: () => void;
  onChangeTimer: () => void;
  /** A test from a package: what to show instead of the results (they are being saved). */
  assignedDone?: (outcome: TestOutcome) => React.ReactNode;
}) {
  const [startedAt] = useState(() => Date.now());
  const deadline = run.minutes === null ? null : startedAt + run.minutes * 60_000;
  const [answers, setAnswers] = useState<Answers>(() =>
    run.puzzles.map((p) => p.missing.map(() => null)),
  );
  const [shown, setShown] = useState<boolean[]>(() => run.puzzles.map(() => false));
  const [finishedAt, setFinishedAt] = useState<number | null>(null);
  const [snapshot, setSnapshot] = useState<IntegritySnapshot | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [finishedAt]);

  if (finishedAt === null) {
    return (
      <Test
        run={run}
        deadline={deadline}
        answers={answers}
        setAnswers={setAnswers}
        shown={shown}
        setShown={setShown}
        onFinish={(snap) => {
          setSnapshot(snap);
          setFinishedAt(Date.now());
        }}
      />
    );
  }
  const used = (deadline === null ? finishedAt : Math.min(finishedAt, deadline)) - startedAt;
  if (assignedDone) {
    const rightAt = run.puzzles.map((p, i) => !shown[i] && isRight(p, answers[i]));
    return assignedDone({
      score: rightAt.filter(Boolean).length,
      total: run.puzzles.length,
      answered: answers.filter((a) => !isEmpty(a)).length,
      usedMs: used,
      outOfTime: deadline !== null && finishedAt >= deadline,
      details: {
        byGroup: SERPENTINE_LEVELS.map((level) => {
          const mine = run.puzzles.map((p, i) => ({ p, i })).filter(({ p }) => p.level === level);
          return {
            group: SERPENTINE_LEVEL_NAMES[level],
            right: mine.filter(({ i }) => rightAt[i]).length,
            total: mine.length,
          };
        }).filter((g) => g.total > 0),
      },
      integrity: outcomeIntegrity(snapshot),
    });
  }
  return (
    <Results
      run={run}
      answers={answers}
      shown={shown}
      used={(deadline === null ? finishedAt : Math.min(finishedAt, deadline)) - startedAt}
      outOfTime={deadline !== null && finishedAt >= deadline}
      snapshot={snapshot}
      onRestart={onRestart}
      onChangeTimer={onChangeTimer}
    />
  );
}

function Test({
  run,
  deadline,
  answers,
  setAnswers,
  shown,
  setShown,
  onFinish,
}: {
  run: Run;
  deadline: number | null;
  answers: Answers;
  setAnswers: (a: Answers) => void;
  shown: boolean[];
  setShown: (s: boolean[]) => void;
  onFinish: (snapshot: IntegritySnapshot | null) => void;
}) {
  const { puzzles, integrity } = run;
  const total = puzzles.length;
  const [index, setIndex] = useState(0);
  /** The gap the next choice goes to. */
  const [slot, setSlot] = useState(0);
  const [confirming, setConfirming] = useState(false);
  /** Puzzles whose answer was shown and then hidden again. */
  const [hidden, setHidden] = useState<Set<number>>(() => new Set());
  const advance = useRef<number | undefined>(undefined);
  const finishedRef = useRef(false);
  const now = useNow(deadline !== null);
  const left = deadline === null ? null : deadline - now;
  const puzzle = puzzles[index];
  const picked = answers[index];
  const two = puzzle.missing.length > 1;
  /** No Show answer: anti-cheat is on, or the test is from a package. */
  const noHints = integrity.enabled || run.assigned;
  const revealed = !noHints && shown[index] && !hidden.has(index);
  const unanswered = answers.filter((a) => a.some((o) => o === null)).length;

  const monitor = useIntegrityMonitor({
    testName: "Serpentine sequence puzzle",
    settings: integrity,
    active: true,
    questionIndex: index,
    questionLabel: `Puzzle ${index + 1}`,
    questionGroup: SERPENTINE_LEVEL_NAMES[puzzle.level],
  });

  const finish = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    window.clearTimeout(advance.current);
    const snap = integrity.enabled
      ? monitor.finalize(
          puzzles.map((p, i) => ({
            index: i,
            label: `Puzzle ${i + 1}`,
            group: SERPENTINE_LEVEL_NAMES[p.level],
            correct: !shown[i] && isRight(p, answers[i]),
            unanswered: isEmpty(answers[i]),
          })),
        )
      : null;
    onFinish(snap);
  }, [integrity.enabled, monitor, puzzles, shown, answers, onFinish]);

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

  // On a new puzzle, start from its first empty gap; on a phone, from its top.
  const top = useRef<HTMLElement>(null);
  useEffect(() => {
    setSlot(
      Math.max(
        0,
        answers[index].findIndex((o) => o === null),
      ),
    );
    if (top.current && top.current.getBoundingClientRect().top < 64) {
      top.current.scrollIntoView({ block: "start" });
    }
    // Only when the puzzle changes, not with every answer.
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
      const mine = [...answers[index]];
      mine[slot] = option;
      const next = [...answers];
      next[index] = mine;
      setAnswers(next);
      window.clearTimeout(advance.current);
      const empty = mine.findIndex((o, k) => o === null && k > slot);
      const anyEmpty = mine.findIndex((o) => o === null);
      if (empty >= 0 || anyEmpty >= 0) {
        setSlot(empty >= 0 ? empty : anyEmpty);
        return;
      }
      // With the answer on screen, stay to read the explanation.
      if (index < total - 1 && !revealed)
        advance.current = window.setTimeout(() => setIndex(index + 1), 300);
    },
    [answers, setAnswers, index, slot, total, revealed],
  );

  /* Showing an answer marks the puzzle as looked at for good; hiding it again
     only takes it off the screen. */
  const toggleAnswer = () => {
    if (noHints) return;
    window.clearTimeout(advance.current);
    const rest = new Set(hidden);
    if (revealed) rest.add(index);
    else rest.delete(index);
    setHidden(rest);
    if (!shown[index]) {
      const next = [...shown];
      next[index] = true;
      setShown(next);
    }
  };

  useEffect(() => {
    if (monitor.mouseOnly) return;
    const onKey = (e: KeyboardEvent) => {
      if (confirming || monitor.shielded || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.target instanceof HTMLElement && e.target.closest("input, textarea")) return;
      const k = e.key.toUpperCase();
      const digits = ["1", "2", "3", "4", "5", "6", "7", "8"];
      const option = Math.max(digits.indexOf(k), OPTION_LETTERS.indexOf(k));
      if (option >= 0) {
        e.preventDefault();
        choose(option);
      } else if (e.key === "ArrowRight") go(index + 1);
      else if (e.key === "ArrowLeft") go(index - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [choose, go, index, confirming, monitor.mouseOnly, monitor.shielded]);

  const filled = revealed
    ? puzzle.missing
    : picked.map((o) => (o === null ? null : puzzle.options[o]));

  return (
    <section ref={top} className="mx-auto max-w-5xl scroll-mt-16 px-4 py-8 sm:px-6 sm:py-10">
      <IntegrityStatusBar monitor={monitor} />
      <IntegrityProtectedArea monitor={monitor}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="font-mono text-sm font-bold">
            Puzzle {index + 1} <span className="text-foreground/50">of {total}</span>
            <span className="ml-3 font-sans font-normal text-foreground/60">
              {SERPENTINE_LEVEL_NAMES[puzzle.level]}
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

        <SerpentineBoard
          puzzle={puzzle}
          filled={filled}
          active={revealed || !two ? null : slot}
          label={boardLabel(puzzle, index + 1)}
          protectedCanvas={integrity.enabled}
          className="mx-auto mt-6 max-w-3xl"
        />

        <div className="mx-auto mt-6 max-w-xl">
          <p className={`text-sm ${MUTED}`}>
            {two
              ? "Which two figures come next? Pick one for gap 1, then one for gap 2. Both must be right."
              : "Which figure comes next?"}
          </p>
          {two && (
            <div className="mt-3 flex gap-2" role="group" aria-label="Gaps">
              {puzzle.missing.map((_, k) => {
                const o = picked[k];
                const on = !revealed && slot === k;
                return (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setSlot(k)}
                    disabled={revealed}
                    aria-pressed={on}
                    aria-label={`Gap ${k + 1}${o === null ? ", empty" : `, choice ${OPTION_LETTERS[o]}`}`}
                    className={`flex items-center gap-2 rounded-[10px] border px-2.5 py-1.5 text-sm font-semibold transition-colors ${
                      on
                        ? "border-[#e86fa6] bg-primary/20 ring-2 ring-[#e86fa6]"
                        : "border-border bg-card hover:border-foreground/50"
                    }`}
                  >
                    Gap {k + 1}
                    <span className="grid h-8 w-8 place-items-center rounded-[6px] border border-border bg-white font-mono text-black/45">
                      {o === null ? (
                        "?"
                      ) : (
                        <BeadPicture bead={puzzle.options[o]} protectedCanvas={integrity.enabled} />
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
          <SerpentineChoices
            puzzle={puzzle}
            picked={picked}
            onChoose={choose}
            reveal={revealed}
            protectedCanvas={integrity.enabled}
            className="mt-4"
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
                aria-describedby="serpentine-note"
              >
                {revealed ? "Hide answer" : "Show answer"}
              </button>
            )}
            {index < total - 1 ? (
              <button type="button" className={BTN_NAV} onClick={() => go(index + 1)}>
                {isEmpty(picked) ? "Skip" : "Next"}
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
          <p id="serpentine-note" className={`mt-3 text-xs ${MUTED}`}>
            {integrity.enabled ? (
              monitor.mouseOnly ? (
                monitor.text.noteMouseOnly
              ) : (
                monitor.text.noteActive
              )
            ) : (
              <>
                <span className="hidden sm:inline">Keys: 1–8 or A–H to choose, ← → to move. </span>A
                puzzle whose answer you look at doesn't count in the score.
              </>
            )}
          </p>
        </div>

        <nav aria-label="All puzzles" className="mt-10 border-t border-border pt-5">
          <ol className="flex flex-wrap gap-1.5">
            {puzzles.map((_, i) => {
              const done = answers[i].every((o) => o !== null);
              const started = !isEmpty(answers[i]);
              return (
                <li key={i}>
                  <button
                    type="button"
                    onClick={() => go(i)}
                    aria-current={i === index ? "step" : undefined}
                    aria-label={`Puzzle ${i + 1}${done ? ", answered" : started ? ", partly answered" : ""}`}
                    className={`h-8 w-8 rounded-[8px] border font-mono text-xs font-bold transition-colors ${
                      done
                        ? "border-foreground/60 bg-foreground/80 text-background"
                        : started
                          ? "border-foreground/60 bg-foreground/25"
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
                : `${unanswered} of ${total} puzzles aren't fully answered yet${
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

/** The cycles, and the figures they lead to. */
function Explanation({ puzzle, className = "" }: { puzzle: SerpentinePuzzle; className?: string }) {
  const two = puzzle.missing.length > 1;
  return (
    <div className={`text-sm leading-relaxed ${className}`}>
      <p className="font-semibold">
        Why {puzzle.answer.map((a) => OPTION_LETTERS[a]).join(" and ")} {two ? "are" : "is"} right
      </p>
      <ul className={`mt-1 list-disc space-y-1 pl-5 ${MUTED}`}>
        {puzzle.explanation.map((r) => (
          <li key={r}>{r}</li>
        ))}
      </ul>
      <p className="mt-2">
        {two
          ? `So gap 1 is a ${describeBead(puzzle.missing[0])} (${OPTION_LETTERS[puzzle.answer[0]]}) and gap 2 a ${describeBead(puzzle.missing[1])} (${OPTION_LETTERS[puzzle.answer[1]]}).`
          : `So the next figure is a ${describeBead(puzzle.missing[0])} (${OPTION_LETTERS[puzzle.answer[0]]}).`}
      </p>
    </div>
  );
}

function Results({
  run,
  answers,
  shown,
  used,
  outOfTime,
  snapshot,
  onRestart,
  onChangeTimer,
}: {
  run: Run;
  answers: Answers;
  shown: boolean[];
  used: number;
  outOfTime: boolean;
  snapshot: IntegritySnapshot | null;
  onRestart: () => void;
  onChangeTimer: () => void;
}) {
  const { puzzles, minutes } = run;
  const [onlyMistakes, setOnlyMistakes] = useState(true);
  // A puzzle whose answer was looked at doesn't count, whatever was chosen.
  const rightAt = puzzles.map((p, i) => !shown[i] && isRight(p, answers[i]));
  const score = rightAt.filter(Boolean).length;
  const shownCount = shown.filter(Boolean).length;
  const blank = answers.filter(isEmpty).length;
  const levels = SERPENTINE_LEVELS.map((level) => {
    const mine = puzzles.map((p, i) => ({ p, i })).filter(({ p }) => p.level === level);
    return { level, total: mine.length, right: mine.filter(({ i }) => rightAt[i]).length };
  });
  const list = puzzles.map((p, i) => ({ p, i })).filter(({ i }) => !onlyMistakes || !rightAt[i]);
  const status = (i: number) =>
    shown[i] ? "Answer shown" : rightAt[i] ? "Right" : isEmpty(answers[i]) ? "No answer" : "Wrong";
  const yours = (i: number) =>
    answers[i].map((o) => (o === null ? "–" : OPTION_LETTERS[o])).join(", ");

  return (
    <section className="mx-auto max-w-5xl px-4 py-14 sm:px-6 sm:py-16">
      <p className={LABEL}>{outOfTime ? "Time is up" : "Test finished"}</p>
      <h1 className="mt-4 font-sans text-4xl font-semibold tracking-tight sm:text-5xl">
        {score} of {puzzles.length} right
      </h1>
      <p className={`mt-3 text-lg ${MUTED}`}>
        In {clock(used)}
        {minutes === null ? " with no timer" : ` of ${minutes}:00`}. {blank} left unanswered.
        {shownCount > 0 &&
          ` You looked at the answer of ${shownCount} ${shownCount === 1 ? "puzzle" : "puzzles"}, which ${shownCount === 1 ? "doesn't" : "don't"} count.`}
      </p>

      {snapshot && (
        <IntegrityReportCard
          snapshot={snapshot}
          scoreSummary={`${score} of ${puzzles.length} right (${clock(used)})`}
        />
      )}

      <dl className="mt-8 grid max-w-2xl grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-4">
        {levels.map(({ level, total, right }) => (
          <div key={level} className="border-t-2 border-foreground pt-3">
            <dt className="text-sm text-foreground/65">{SERPENTINE_LEVEL_NAMES[level]}</dt>
            <dd className="mt-1 font-mono text-xl font-bold">
              {right}/{total}
            </dd>
          </div>
        ))}
      </dl>

      <p className={`mt-8 max-w-2xl text-sm leading-relaxed ${MUTED}`}>
        This score is for your own practice. With two gaps, a puzzle counts only when both are
        right. Watch which features trip you up, the dot or cycles of different lengths, and
        practise those.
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
          {minutes === null ? "Set a timer" : "Change the timer"}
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
      {list.length === 0 ? (
        <p className={`mt-6 ${MUTED}`}>Nothing missed. Every answer was right.</p>
      ) : (
        <ol className="mt-6 space-y-10">
          {list.map(({ p, i }) => (
            <li key={i} className="grid gap-6 border-b border-border pb-10 lg:grid-cols-5">
              <div className="lg:col-span-3">
                <p className="font-mono text-sm font-bold">
                  Puzzle {i + 1}
                  <span className="ml-3 font-sans font-normal text-foreground/60">
                    {SERPENTINE_LEVEL_NAMES[p.level]} · {status(i)}
                    {!isEmpty(answers[i]) && ` · Your answer: ${yours(i)}`}
                  </span>
                </p>
                <SerpentineBoard
                  puzzle={p}
                  filled={p.missing}
                  label={boardLabel(p, i + 1)}
                  className="mt-3"
                />
              </div>
              <div className="lg:col-span-2 lg:pt-8">
                <SerpentineChoices puzzle={p} picked={answers[i]} reveal />
                <Explanation puzzle={p} className="mt-4" />
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
