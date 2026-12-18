/* The test and its results for the aptitude tests whose questions have text
   choices (number series, reading comprehension): free movement between
   questions, an optional timer, Show answer, and a review of the misses. */
import { Link } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, Check, Clock3, RotateCcw, X } from "lucide-react";
import {
  BTN_NAV,
  BTN_PRIMARY,
  BTN_SECONDARY,
  LABEL,
  MUTED,
} from "@/components/aptitude/PuzzleParts";
import { clock, LETTERS, useNow } from "@/components/aptitude/timing";
import { UI_EN, type UiText } from "@/components/aptitude/uiText";
import {
  DEFAULT_INTEGRITY_SETTINGS,
  type IntegritySettings,
  type IntegritySnapshot,
} from "@/lib/aptitudeIntegrity";
import { useIntegrityMonitor } from "@/components/aptitude/useIntegrityMonitor";
import type { IntegrityText } from "@/lib/integrityText";
import {
  IntegrityProtectedArea,
  IntegrityReportCard,
  IntegrityStatusBar,
} from "@/components/aptitude/IntegrityGuard";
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

export type ChoiceItem = {
  /** What the results group it under: a level, or the text it belongs to. */
  group: string;
  /** A text the question is about, shown beside it. */
  passage?: { title: string; paragraphs: string[] };
  prompt: ReactNode;
  options: string[];
  answer: number;
  /** Why the answer is right, a sentence a line. */
  explanation: string[];
};

type Props = {
  items: ChoiceItem[];
  /** The time limit in minutes, or null for no timer. */
  minutes: number | null;
  /** The groups in the order the results list them, and what they are called. */
  groups: string[];
  groupHeading: string;
  /** Show each question's group above it (a level, say). */
  showGroup?: boolean;
  /** Choices in a grid of three, or one under another. */
  layout: "grid" | "list";
  question: string;
  /** Test name shown in the integrity report (e.g. "Number series"). */
  testName?: string;
  /** Anti-cheat & integrity monitoring settings. */
  integrity?: IntegritySettings;
  onRestart: () => void;
  onChangeTimer: () => void;
  /** What the test says; English by default. */
  text?: UiText;
  /** What the anti-cheat parts say, in the same language; English by default. */
  integrityText?: IntegrityText;
  /**
   * A test from a test package: answers can't be shown, and what this returns
   * (the results being saved) is shown instead of the results.
   */
  assignedDone?: (result: ChoiceResult) => ReactNode;
};

/** A finished test, for a test package. */
export type ChoiceResult = {
  right: number;
  total: number;
  answered: number;
  usedMs: number;
  outOfTime: boolean;
  /** Right answers by group (level or text), in the groups' order. */
  byGroup: { group: string; right: number; total: number }[];
  integritySnapshot: IntegritySnapshot | null;
};

/** Runs one test from start to results. Give it a new `key` for a new test. */
export function ChoiceTest(props: Props) {
  const { items, minutes } = props;
  const integrity = props.integrity ?? DEFAULT_INTEGRITY_SETTINGS;
  const t = props.text ?? UI_EN;
  const [startedAt] = useState(() => Date.now());
  const deadline = minutes === null ? null : startedAt + minutes * 60_000;
  const [answers, setAnswers] = useState<(number | null)[]>(() => items.map(() => null));
  const [shown, setShown] = useState<boolean[]>(() => items.map(() => false));
  const [finishedAt, setFinishedAt] = useState<number | null>(null);
  const [integritySnapshot, setIntegritySnapshot] = useState<IntegritySnapshot | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [finishedAt]);

  if (finishedAt === null) {
    return (
      <Running
        noHints={integrity.enabled || !!props.assignedDone}
        {...props}
        t={t}
        deadline={deadline}
        answers={answers}
        setAnswers={setAnswers}
        shown={shown}
        setShown={setShown}
        onFinish={(snap) => {
          setIntegritySnapshot(snap);
          setFinishedAt(Date.now());
        }}
      />
    );
  }
  const used = (deadline === null ? finishedAt : Math.min(finishedAt, deadline)) - startedAt;
  const outOfTime = deadline !== null && finishedAt >= deadline;
  if (props.assignedDone) {
    const right = (i: number) => !shown[i] && answers[i] === items[i].answer;
    return props.assignedDone({
      right: items.filter((_, i) => right(i)).length,
      total: items.length,
      answered: answers.filter((a) => a !== null).length,
      usedMs: used,
      outOfTime,
      byGroup: props.groups.map((group) => {
        const mine = items.map((it, i) => ({ it, i })).filter(({ it }) => it.group === group);
        return { group, right: mine.filter(({ i }) => right(i)).length, total: mine.length };
      }),
      integritySnapshot,
    });
  }
  return (
    <Results
      {...props}
      t={t}
      answers={answers}
      shown={shown}
      used={(deadline === null ? finishedAt : Math.min(finishedAt, deadline)) - startedAt}
      outOfTime={deadline !== null && finishedAt >= deadline}
      integritySnapshot={integritySnapshot}
    />
  );
}

/* ---------- The test ---------- */

function Running({
  items,
  layout,
  question,
  showGroup,
  testName = "Aptitude test",
  integrity = DEFAULT_INTEGRITY_SETTINGS,
  deadline,
  answers,
  setAnswers,
  shown,
  setShown,
  onFinish,
  integrityText,
  t,
  noHints,
}: Props & {
  /** No Show answer: anti-cheat is on, or the test is from a package. */
  noHints: boolean;
  t: UiText;
  deadline: number | null;
  answers: (number | null)[];
  setAnswers: (a: (number | null)[]) => void;
  shown: boolean[];
  setShown: (s: boolean[]) => void;
  onFinish: (snapshot: IntegritySnapshot | null) => void;
}) {
  const total = items.length;
  const [index, setIndex] = useState(0);
  const [confirming, setConfirming] = useState(false);
  /** Questions whose answer was shown and then hidden again. */
  const [hidden, setHidden] = useState<Set<number>>(() => new Set());
  const advance = useRef<number | undefined>(undefined);
  const finishedRef = useRef(false);
  const now = useNow(deadline !== null);
  const left = deadline === null ? null : deadline - now;
  const item = items[index];
  const chosen = answers[index];
  const revealed = !noHints && shown[index] && !hidden.has(index);
  const unanswered = answers.filter((a) => a === null).length;

  const monitor = useIntegrityMonitor({
    testName,
    settings: integrity,
    active: true,
    questionIndex: index,
    questionLabel: t.question(index + 1),
    questionGroup: item.group,
    text: integrityText,
  });

  const handleFinish = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    window.clearTimeout(advance.current);
    const snap = integrity.enabled
      ? monitor.finalize(
          items.map((it, i) => ({
            index: i,
            label: t.question(i + 1),
            group: it.group,
            correct: !shown[i] && answers[i] === it.answer,
            unanswered: answers[i] === null,
          })),
        )
      : null;
    onFinish(snap);
  }, [integrity.enabled, monitor, items, shown, answers, onFinish, t]);

  useEffect(() => {
    if (left !== null && left <= 0) handleFinish();
  }, [left, handleFinish]);

  // Leaving the page by accident would lose the answers.
  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, []);
  useEffect(() => () => window.clearTimeout(advance.current), []);

  // On a phone the choices sit below the question: show the next one from its top.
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
      const next = [...answers];
      next[index] = option;
      setAnswers(next);
      window.clearTimeout(advance.current);
      // With the answer on screen, stay to read the explanation.
      if (index < total - 1 && !revealed)
        advance.current = window.setTimeout(() => setIndex(index + 1), 250);
    },
    [answers, setAnswers, index, total, revealed],
  );

  /* Showing an answer marks the question as looked at for good; hiding it
     again only takes it off the screen. */
  const toggleAnswer = () => {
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
      const n = item.options.length;
      const digits = ["1", "2", "3", "4", "5", "6"].slice(0, n);
      const option = Math.max(digits.indexOf(k), LETTERS.slice(0, n).indexOf(k));
      if (option >= 0) {
        e.preventDefault();
        choose(option);
      } else if (e.key === "ArrowRight") go(index + 1);
      else if (e.key === "ArrowLeft") go(index - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [choose, go, index, confirming, item.options.length, monitor.mouseOnly, monitor.shielded]);

  const questionBlock = (
    <div>
      <div className="text-lg leading-relaxed">{item.prompt}</div>
      <p className={`mt-4 mb-3 text-sm ${MUTED}`}>{question}</p>
      <Options
        item={item}
        chosen={chosen}
        onChoose={choose}
        reveal={revealed}
        layout={layout}
        t={t}
      />
      <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          className={BTN_NAV}
          onClick={() => go(index - 1)}
          disabled={index === 0}
        >
          <ArrowLeft className="h-4 w-4" aria-hidden />
          {t.previous}
        </button>
        {!noHints && (
          <button
            type="button"
            className={BTN_NAV}
            onClick={toggleAnswer}
            aria-pressed={revealed}
            aria-describedby="choice-test-note"
          >
            {revealed ? t.hideAnswer : t.showAnswer}
          </button>
        )}
        {index < total - 1 ? (
          <button type="button" className={BTN_NAV} onClick={() => go(index + 1)}>
            {chosen === null ? t.skip : t.next}
            <ArrowRight className="h-4 w-4" aria-hidden />
          </button>
        ) : (
          <button
            type="button"
            className={`${BTN_PRIMARY} px-3`}
            onClick={() => setConfirming(true)}
          >
            {t.finish}
          </button>
        )}
      </div>
      {revealed && (
        <Explanation
          item={item}
          t={t}
          className="mt-5 rounded-[12px] border border-emerald-600/40 bg-card px-4 py-3"
        />
      )}
      <p id="choice-test-note" className={`mt-3 text-xs ${MUTED}`}>
        {integrity.enabled ? (
          monitor.mouseOnly ? (
            monitor.text.noteMouseOnly
          ) : (
            monitor.text.noteActive
          )
        ) : (
          <>
            <span className="hidden sm:inline">
              {t.keys(item.options.length, LETTERS[item.options.length - 1])}{" "}
            </span>
            {t.shownDoesntCount}
          </>
        )}
      </p>
    </div>
  );

  return (
    <section ref={top} className="mx-auto max-w-5xl scroll-mt-16 px-4 py-8 sm:px-6 sm:py-10">
      <IntegrityStatusBar monitor={monitor} />
      <IntegrityProtectedArea monitor={monitor}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="font-mono text-sm font-bold">
            {t.question(index + 1)} <span className="text-foreground/50">{t.ofTotal(total)}</span>
            {showGroup && (
              <span className="ml-3 font-sans font-normal text-foreground/60">{item.group}</span>
            )}
          </p>
          <div className="flex items-center gap-3">
            {left !== null && (
              <p
                role="timer"
                aria-label={t.timeLeft}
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
              {t.finish}
            </button>
          </div>
        </div>

        {item.passage ? (
          <div className="mt-6 grid gap-8 md:grid-cols-2 md:items-start">
            <Passage passage={item.passage} />
            {questionBlock}
          </div>
        ) : (
          <div className="mx-auto mt-8 max-w-xl">{questionBlock}</div>
        )}

        <nav aria-label={t.allQuestions} className="mt-10 border-t border-border pt-5">
          <ol className="flex flex-wrap gap-1.5">
            {items.map((_, i) => {
              const answered = answers[i] !== null;
              return (
                <li key={i}>
                  <button
                    type="button"
                    onClick={() => go(i)}
                    aria-current={i === index ? "step" : undefined}
                    aria-label={t.questionAria(i + 1, answered)}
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
            <AlertDialogTitle>{t.finishTitle}</AlertDialogTitle>
            <AlertDialogDescription>
              {unanswered === 0
                ? t.allAnswered
                : t.someUnanswered(unanswered, total, left === null ? null : clock(left))}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t.keepGoing}</AlertDialogCancel>
            <AlertDialogAction onClick={handleFinish}>{t.finishAndSee}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}

/* ---------- Parts ---------- */

function Passage({ passage }: { passage: NonNullable<ChoiceItem["passage"]> }) {
  return (
    <article className="rounded-[14px] border border-border bg-card p-5">
      <h2 className="font-sans text-lg font-semibold tracking-tight">{passage.title}</h2>
      {passage.paragraphs.map((p, i) => (
        <p key={i} className="mt-3 text-[0.95rem] leading-relaxed">
          {p}
        </p>
      ))}
    </article>
  );
}

/** The choices. With `reveal`, marks the right one (and a wrong pick). */
function Options({
  item,
  chosen,
  onChoose,
  reveal = false,
  layout,
  t,
}: {
  t: UiText;
  item: ChoiceItem;
  chosen: number | null;
  onChoose?: (i: number) => void;
  reveal?: boolean;
  layout: "grid" | "list";
}) {
  // Two numbers in a choice need more room: two columns on a phone.
  const long = item.options.some((o) => o.length > 5);
  return (
    <div
      className={
        layout === "list"
          ? "grid gap-2"
          : long
            ? "grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3"
            : "grid grid-cols-3 gap-2.5 sm:gap-3"
      }
    >
      {item.options.map((text, i) => {
        const right = reveal && i === item.answer;
        const wrongPick = reveal && i === chosen && chosen !== item.answer;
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
            <span className="font-mono text-xs font-bold text-foreground/55">{LETTERS[i]}</span>
            <span
              className={
                layout === "list"
                  ? "text-[0.95rem] font-semibold"
                  : `font-mono font-bold tabular-nums ${long ? "text-lg" : "text-xl"}`
              }
            >
              {text}
            </span>
            {right && (
              <Check
                className="ml-auto h-4 w-4 shrink-0 text-emerald-600"
                strokeWidth={3}
                aria-label={t.rightAnswer}
              />
            )}
            {wrongPick && (
              <X
                className="ml-auto h-4 w-4 shrink-0 text-[#c2185b]"
                strokeWidth={3}
                aria-label={t.yourAnswer}
              />
            )}
          </>
        );
        const box = `flex items-center gap-3 rounded-[10px] border bg-card px-3.5 ${
          layout === "grid" ? "py-4" : "py-3"
        } text-left ${look}`;
        return onChoose ? (
          <button
            key={i}
            type="button"
            onClick={() => onChoose(i)}
            aria-pressed={picked}
            aria-label={t.choiceAria(LETTERS[i], text)}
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

function Explanation({
  item,
  t,
  className = "",
}: {
  item: ChoiceItem;
  t: UiText;
  className?: string;
}) {
  return (
    <div className={`text-sm leading-relaxed ${className}`}>
      <p className="font-semibold">{t.whyRight(LETTERS[item.answer], item.options[item.answer])}</p>
      <ul className={`mt-1 list-disc space-y-1 pl-5 ${MUTED}`}>
        {item.explanation.map((r) => (
          <li key={r}>{r}</li>
        ))}
      </ul>
    </div>
  );
}

/* ---------- After the test ---------- */

function Results({
  items,
  minutes,
  groups,
  groupHeading,
  layout,
  answers,
  shown,
  used,
  outOfTime,
  integritySnapshot,
  onRestart,
  onChangeTimer,
  integrityText,
  t,
}: Props & {
  t: UiText;
  answers: (number | null)[];
  shown: boolean[];
  used: number;
  outOfTime: boolean;
  integritySnapshot: IntegritySnapshot | null;
}) {
  const [onlyMistakes, setOnlyMistakes] = useState(true);
  // A question whose answer was looked at doesn't count, whatever was chosen.
  const rightAt = items.map((it, i) => !shown[i] && answers[i] === it.answer);
  const score = rightAt.filter(Boolean).length;
  const shownCount = shown.filter(Boolean).length;
  const byGroup = groups.map((g) => {
    const mine = items.map((it, i) => ({ it, i })).filter(({ it }) => it.group === g);
    return { g, total: mine.length, right: mine.filter(({ i }) => rightAt[i]).length };
  });
  const list = items.map((it, i) => ({ it, i })).filter(({ i }) => !onlyMistakes || !rightAt[i]);
  const status = (i: number) =>
    shown[i] ? t.answerShown : rightAt[i] ? t.right : answers[i] === null ? t.noAnswer : t.wrong;

  return (
    <section className="mx-auto max-w-5xl px-4 py-14 sm:px-6 sm:py-16">
      <p className={LABEL}>{outOfTime ? t.timeIsUp : t.testFinished}</p>
      <h1 className="mt-4 font-sans text-4xl font-semibold tracking-tight sm:text-5xl">
        {t.scoreTitle(score, items.length)}
      </h1>
      <p className={`mt-3 text-lg ${MUTED}`}>
        {t.summary(clock(used), minutes, answers.filter((a) => a === null).length, shownCount)}
      </p>

      {integritySnapshot && (
        <IntegrityReportCard
          snapshot={integritySnapshot}
          scoreSummary={`${t.scoreTitle(score, items.length)} (${clock(used)})`}
          text={integrityText}
        />
      )}

      <h2 className="mt-8 text-sm font-semibold">{groupHeading}</h2>
      <dl
        className={`mt-3 grid max-w-3xl grid-cols-2 gap-x-6 gap-y-5 ${
          byGroup.length === 5 ? "sm:grid-cols-5" : "sm:grid-cols-4"
        }`}
      >
        {byGroup.map(({ g, total, right }) => (
          <div key={g} className="border-t-2 border-foreground pt-3">
            <dt className="text-sm text-foreground/65">{g}</dt>
            <dd className="mt-1 font-mono text-xl font-bold">
              {right}/{total}
            </dd>
          </div>
        ))}
      </dl>

      <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-4">
        <button type="button" onClick={onRestart} className={BTN_PRIMARY}>
          <RotateCcw className="h-4 w-4" aria-hidden />
          {t.takeNew}
        </button>
        <button
          type="button"
          onClick={onChangeTimer}
          className="text-sm font-semibold underline decoration-foreground/30 underline-offset-4 hover:decoration-foreground"
        >
          {minutes === null ? t.setTimer : t.changeTimer}
        </button>
        <Link
          to="/aptitude"
          className="text-sm font-semibold underline decoration-foreground/30 underline-offset-4 hover:decoration-foreground"
        >
          {t.allTests}
        </Link>
      </div>

      <div className="mt-14 flex flex-wrap items-end justify-between gap-4 border-t border-border pt-8">
        <h2 className="font-sans text-2xl font-semibold tracking-tight">{t.goThrough}</h2>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={onlyMistakes}
            onChange={(e) => setOnlyMistakes(e.target.checked)}
            className="h-4 w-4 accent-[#e86fa6]"
          />
          {t.onlyMissed}
        </label>
      </div>
      {list.length === 0 ? (
        <p className={`mt-6 ${MUTED}`}>{t.nothingMissed}</p>
      ) : (
        <ol className="mt-6 space-y-10">
          {list.map(({ it, i }) => (
            <li key={i} className="grid gap-6 border-b border-border pb-10 md:grid-cols-2">
              <div>
                <p className="font-mono text-sm font-bold">
                  {t.question(i + 1)}
                  <span className="ml-3 font-sans font-normal text-foreground/60">
                    {it.group} · {status(i)}
                  </span>
                </p>
                <div className="mt-3 text-[1.05rem] leading-relaxed">{it.prompt}</div>
                {it.passage && (
                  <details className="mt-3 text-sm">
                    <summary className="cursor-pointer font-semibold">{t.showText}</summary>
                    <div className="mt-2">
                      <Passage passage={it.passage} />
                    </div>
                  </details>
                )}
              </div>
              <div className="md:pt-8">
                <Options item={it} chosen={answers[i]} reveal layout={layout} t={t} />
                <Explanation item={it} t={t} className="mt-4" />
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
