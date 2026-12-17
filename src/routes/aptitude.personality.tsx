import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, RotateCcw } from "lucide-react";
import { MarketingShell } from "@/components/MarketingShell";
import { BackLink, Facts } from "@/components/aptitude/IntroParts";
import { BTN_PRIMARY, BTN_SECONDARY, LABEL, MUTED } from "@/components/aptitude/PuzzleParts";
import {
  DEFAULT_COUNT,
  makePersonalityTest,
  MAX_COUNT,
  MIN_COUNT,
  minutesFor,
  parseCount,
  SCALE,
  scoreTraits,
  SUGGESTED_COUNTS,
  TRAITS,
  type Item,
} from "@/lib/personalityTest";

const TITLE = "Personality practice test — Talentloom Aptitude";
const DESCRIPTION = `Get to know the personality questionnaires used in hiring: answer ${MIN_COUNT} to ${MAX_COUNT} statements on five broad traits and see your own profile at the end. Free, no sign-in.`;

export const Route = createFileRoute("/aptitude/personality")({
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
  component: PersonalityTest,
});

/** How many statements one page shows. */
const PAGE = 6;

function PersonalityTest() {
  const [run, setRun] = useState<{ key: number; items: Item[] } | null>(null);
  // What the visitor typed, kept as text so a half-typed number can be corrected.
  const [countText, setCountText] = useState(String(DEFAULT_COUNT));
  const count = parseCount(countText);
  const start = () => {
    if (count === null) return;
    const seed = Math.floor(Math.random() * 2 ** 31);
    setRun({ key: seed, items: makePersonalityTest(seed, count) });
    window.scrollTo({ top: 0 });
  };
  return (
    <MarketingShell plain>
      {run ? (
        <Questionnaire key={run.key} items={run.items} onRestart={start} />
      ) : (
        <Intro onStart={start} countText={countText} setCountText={setCountText} />
      )}
    </MarketingShell>
  );
}

/** What a length means for the profile, in a sentence. */
function lengthNote(n: number) {
  if (n === MAX_COUNT) return "Every statement: the steadiest profile.";
  if (n < TRAITS.length)
    return "Fewer statements than traits: some traits get none, so the profile covers only some of them.";
  const each =
    n % TRAITS.length === 0
      ? `${n / TRAITS.length}`
      : `${Math.floor(n / TRAITS.length)}–${Math.ceil(n / TRAITS.length)}`;
  return `${each} statements on each trait. ${n < 20 ? "A short test gives only a rough profile." : "More statements give a steadier profile."}`;
}

/** How many statements to answer, from 1 to 200: fewer is quicker, more gives a steadier profile. */
function LengthSetting({
  countText,
  setCountText,
}: {
  countText: string;
  setCountText: (t: string) => void;
}) {
  const count = parseCount(countText);
  return (
    <fieldset className="mt-8 rounded-[14px] border border-border bg-card p-4">
      <legend className={`px-1 ${LABEL}`}>How many statements</legend>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <label className="flex items-center gap-2 text-sm font-medium">
          <input
            type="number"
            inputMode="numeric"
            min={MIN_COUNT}
            max={MAX_COUNT}
            step={1}
            value={countText}
            onChange={(e) => setCountText(e.target.value)}
            aria-label={`Number of statements, ${MIN_COUNT} to ${MAX_COUNT}`}
            aria-invalid={count === null}
            aria-describedby="count-note"
            className="w-24 rounded-[10px] border border-border bg-background px-3 py-2 font-mono text-lg font-bold focus:border-[#e86fa6] focus:outline-none aria-[invalid=true]:border-[#c2185b]"
          />
          of {MAX_COUNT}
        </label>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Quick choices">
          {SUGGESTED_COUNTS.map((n) => (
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
        className={`mt-3 text-sm ${count === null ? "text-[#c2185b] dark:text-[#ff8bbb]" : MUTED}`}
      >
        {count === null
          ? `Choose a whole number from ${MIN_COUNT} to ${MAX_COUNT}.`
          : `About ${minutesFor(count)} min. ${lengthNote(count)}`}
      </p>
    </fieldset>
  );
}

function Intro({
  onStart,
  countText,
  setCountText,
}: {
  onStart: () => void;
  countText: string;
  setCountText: (t: string) => void;
}) {
  return (
    <section className="mx-auto max-w-5xl px-4 py-14 sm:px-6 sm:py-20">
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-7">
          <BackLink />
          <p className={`mt-8 ${LABEL}`}>Personality</p>
          <h1 className="mt-4 font-sans text-4xl leading-[1.1] font-semibold tracking-tight sm:text-5xl">
            Personality practice test
          </h1>
          <p className={`mt-5 text-lg leading-relaxed ${MUTED}`}>
            Many employers ask candidates to fill in a personality questionnaire. Get to know the
            format here: say how well each statement describes you, and see your profile on five
            broad traits at the end.
          </p>
          <Facts
            facts={[
              `${MIN_COUNT} to ${MAX_COUNT} statements, your choice`,
              "No right or wrong answers",
              "Your profile on five traits",
              "No sign-in, nothing saved",
            ]}
          />
          <LengthSetting countText={countText} setCountText={setCountText} />
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-4">
            <button
              type="button"
              onClick={onStart}
              className={BTN_PRIMARY}
              disabled={parseCount(countText) === null}
            >
              Start
              <ArrowRight className="h-4 w-4" aria-hidden />
            </button>
          </div>
          <p
            className={`mt-8 rounded-[12px] border border-border bg-card px-4 py-3 text-sm leading-relaxed ${MUTED}`}
          >
            The statements are written by Talentloom for practice. This is not a validated
            personality test: your scores show where your answers fall on each scale, not how you
            compare with other people, and they say nothing about how good you are at a job.
          </p>
        </div>
        <div className="lg:col-span-5">
          <h2 className="font-sans text-xl font-semibold tracking-tight">
            Tips for the real thing
          </h2>
          <ol
            className={`mt-3 list-decimal space-y-2 pl-5 text-[0.95rem] leading-relaxed ${MUTED}`}
          >
            <li>Answer as you are at work, honestly and without thinking too long.</li>
            <li>
              Questionnaires ask about the same thing in different words, sometimes the other way
              round. Answers that try to look perfect tend to contradict each other.
            </li>
            <li>
              No profile is the right one. Employers look for how a profile fits the work, and often
              talk the results through with you.
            </li>
          </ol>
          <h2 className="mt-8 font-sans text-xl font-semibold tracking-tight">The five traits</h2>
          <ul className={`mt-3 space-y-1.5 text-[0.95rem] ${MUTED}`}>
            {TRAITS.map((t) => (
              <li key={t.id}>
                <span className="font-semibold text-foreground">{t.name}</span>:{" "}
                {t.high.toLowerCase()}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

function Questionnaire({ items, onRestart }: { items: Item[]; onRestart: () => void }) {
  const [answers, setAnswers] = useState<(number | null)[]>(() => items.map(() => null));
  const [page, setPage] = useState(0);
  const [done, setDone] = useState(false);
  const pages = Math.ceil(items.length / PAGE);
  const onPage = items.map((it, i) => ({ it, i })).slice(page * PAGE, page * PAGE + PAGE);
  const pageDone = onPage.every(({ i }) => answers[i] !== null);
  const answeredCount = answers.filter((a) => a !== null).length;
  const top = useRef<HTMLElement>(null);

  useEffect(() => {
    if (top.current && top.current.getBoundingClientRect().top < 64) {
      top.current.scrollIntoView({ block: "start" });
    }
  }, [page, done]);

  if (done) {
    return <Profile items={items} answers={answers as number[]} onRestart={onRestart} />;
  }

  return (
    <section ref={top} className="mx-auto max-w-3xl scroll-mt-16 px-4 py-8 sm:px-6 sm:py-10">
      <div className="flex items-center justify-between gap-3">
        <p className="font-mono text-sm font-bold">
          Page {page + 1} <span className="text-foreground/50">of {pages}</span>
        </p>
        <p className="text-sm text-foreground/60">
          {answeredCount} of {items.length} answered
        </p>
      </div>
      <div
        className="mt-3 h-1.5 overflow-hidden rounded-full bg-foreground/10"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={items.length}
        aria-valuenow={answeredCount}
        aria-label="Statements answered"
      >
        <div
          className="h-full bg-[#e86fa6] transition-[width]"
          style={{ width: `${(answeredCount / items.length) * 100}%` }}
        />
      </div>
      <p className={`mt-6 text-sm ${MUTED}`}>How well does each statement describe you?</p>

      <ol className="mt-4 space-y-4">
        {onPage.map(({ it, i }) => (
          <li key={i} className="rounded-[14px] border border-border bg-card p-4">
            <fieldset>
              <legend className="text-[1.02rem] font-semibold">{it.text}</legend>
              <div className="mt-3 grid grid-cols-5 gap-1.5">
                {SCALE.map((label, v) => {
                  const picked = answers[i] === v;
                  return (
                    <label
                      key={v}
                      className={`flex cursor-pointer flex-col items-center gap-1.5 rounded-[10px] border px-1 py-2 text-center text-[0.72rem] leading-tight transition-colors sm:text-xs ${
                        picked
                          ? "border-[#e86fa6] bg-primary/20 font-semibold"
                          : "border-border hover:border-foreground/50"
                      }`}
                    >
                      <input
                        type="radio"
                        name={`statement-${i}`}
                        checked={picked}
                        onChange={() => {
                          const next = [...answers];
                          next[i] = v;
                          setAnswers(next);
                        }}
                        className="h-4 w-4 accent-[#e86fa6]"
                      />
                      {label}
                    </label>
                  );
                })}
              </div>
            </fieldset>
          </li>
        ))}
      </ol>

      <div className="mt-6 flex items-center justify-between gap-3">
        <button
          type="button"
          className={BTN_SECONDARY}
          onClick={() => setPage(page - 1)}
          disabled={page === 0}
        >
          <ArrowLeft className="h-4 w-4" aria-hidden />
          Previous
        </button>
        {page < pages - 1 ? (
          <button
            type="button"
            className={BTN_PRIMARY}
            onClick={() => setPage(page + 1)}
            disabled={!pageDone}
          >
            Next page
            <ArrowRight className="h-4 w-4" aria-hidden />
          </button>
        ) : (
          <button
            type="button"
            className={BTN_PRIMARY}
            onClick={() => setDone(true)}
            disabled={answeredCount < items.length}
          >
            See my profile
            <ArrowRight className="h-4 w-4" aria-hidden />
          </button>
        )}
      </div>
      {!pageDone && (
        <p className={`mt-3 text-right text-xs ${MUTED}`}>
          Answer every statement on the page to go on.
        </p>
      )}
    </section>
  );
}

function Profile({
  items,
  answers,
  onRestart,
}: {
  items: Item[];
  answers: number[];
  onRestart: () => void;
}) {
  const scores = scoreTraits(items, answers);
  const inconsistent = scores.filter((s) => s.inconsistent);
  const band = (score: number) => (score < 40 ? "low" : score > 60 ? "high" : "middle");
  return (
    <section className="mx-auto max-w-3xl px-4 py-14 sm:px-6 sm:py-16">
      <p className={LABEL}>Your profile</p>
      <h1 className="mt-4 font-sans text-4xl font-semibold tracking-tight sm:text-5xl">
        Five traits
      </h1>
      <p className={`mt-3 text-lg leading-relaxed ${MUTED}`}>
        Where your answers fall on each scale, from 0 to 100. The middle of the scale is 50. Neither
        end is better than the other.
      </p>

      <ol className="mt-10 space-y-7">
        {scores.map((s) => {
          const t = TRAITS.find((x) => x.id === s.trait)!;
          if (s.score === null)
            return (
              <li key={s.trait}>
                <h2 className="font-sans text-lg font-semibold tracking-tight">{t.name}</h2>
                <p className={`mt-1 text-sm ${MUTED}`}>
                  No statements on this trait in a test this short, so no score.
                </p>
              </li>
            );
          const b = band(s.score);
          return (
            <li key={s.trait}>
              <div className="flex items-baseline justify-between gap-3">
                <h2 className="font-sans text-lg font-semibold tracking-tight">{t.name}</h2>
                <span className="font-mono text-sm font-bold tabular-nums">{s.score}</span>
              </div>
              <div
                className="relative mt-2 h-2.5 rounded-full bg-foreground/10"
                role="meter"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={s.score}
                aria-label={t.name}
              >
                <div
                  className="absolute inset-y-0 left-0 rounded-full bg-[#e86fa6]"
                  style={{ width: `${s.score}%` }}
                />
                <div
                  className="absolute inset-y-[-3px] left-1/2 w-px bg-foreground/40"
                  aria-hidden
                />
              </div>
              <div className="mt-1.5 flex justify-between gap-4 text-xs text-foreground/60">
                <span className="max-w-[45%]">{t.low}</span>
                <span className="max-w-[45%] text-right">{t.high}</span>
              </div>
              <p className="mt-2 text-sm">
                {b === "middle"
                  ? "Your answers fall near the middle: some of each side."
                  : `Your answers lean to the ${b === "high" ? "right" : "left"}: ${(b === "high" ? t.high : t.low).toLowerCase()}`}
              </p>
            </li>
          );
        })}
      </ol>

      {inconsistent.length > 0 && (
        <p className="mt-10 rounded-[12px] border border-[#e86fa6]/60 bg-primary/10 px-4 py-3 text-sm leading-relaxed">
          On {inconsistent.map((s) => TRAITS.find((t) => t.id === s.trait)!.name).join(", ")} your
          answers to the statements and to their opposites disagreed: for example, agreeing both
          that you plan ahead and that you leave things to the last minute. Real questionnaires
          notice this, so it's worth answering consistently.
        </p>
      )}

      <p className={`mt-10 text-sm leading-relaxed ${MUTED}`}>
        This is practice, not a validated test: the scores aren't compared with other people's. Real
        questionnaires are tried out on a large group first and compare you with it.
      </p>

      <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
        <button type="button" onClick={onRestart} className={BTN_PRIMARY}>
          <RotateCcw className="h-4 w-4" aria-hidden />
          Answer again
        </button>
        <Link
          to="/aptitude"
          className="text-sm font-semibold underline decoration-foreground/30 underline-offset-4 hover:decoration-foreground"
        >
          All aptitude tests
        </Link>
      </div>
    </section>
  );
}
