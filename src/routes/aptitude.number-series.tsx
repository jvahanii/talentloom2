import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { MarketingShell } from "@/components/MarketingShell";
import { ChoiceTest, type ChoiceItem } from "@/components/aptitude/ChoiceTest";
import { BackLink, Facts, StartRow } from "@/components/aptitude/IntroParts";
import { LABEL, MUTED } from "@/components/aptitude/PuzzleParts";
import { TimerSetting } from "@/components/aptitude/TimerSetting";
import { parseMinutes, type TimerChoice } from "@/components/aptitude/timing";
import {
  makeSeries,
  makeSeriesTest,
  SERIES_LENGTH,
  SERIES_LEVEL_NAMES,
  SERIES_LEVELS,
  SERIES_MINUTES,
  type Series,
} from "@/lib/numberSeries";
import { makeRng } from "@/lib/reasoningTest";

const TITLE = "Number series practice test — Talentloom Aptitude";
const DESCRIPTION =
  "Practise number series for aptitude tests: find the next number in 20 series, from easy to hard, with every answer explained. Free, no sign-in.";

export const Route = createFileRoute("/aptitude/number-series")({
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
  component: NumberSeriesTest,
});

/** The numbers of a series in a row, the missing one as a question mark. */
function SeriesRow({ series }: { series: Series }) {
  return (
    <ol
      className="flex flex-wrap items-center gap-2"
      aria-label={`${series.shown.join(", ")}, and then which number?`}
    >
      {series.shown.map((n, i) => (
        <li
          key={i}
          className="grid min-w-12 place-items-center rounded-[10px] border border-foreground/25 bg-card px-3 py-2.5 font-mono text-xl font-bold tabular-nums"
        >
          {n}
        </li>
      ))}
      <li className="grid min-w-12 place-items-center rounded-[10px] border border-dashed border-[#e86fa6] bg-primary/15 px-3 py-2.5 font-mono text-xl font-bold text-foreground/45">
        ?
      </li>
    </ol>
  );
}

const toItem = (s: Series): ChoiceItem => ({
  group: SERIES_LEVEL_NAMES[s.level],
  prompt: <SeriesRow series={s} />,
  options: s.options.map(String),
  answer: s.answer,
  explanation: s.rule,
});

function NumberSeriesTest() {
  const [timer, setTimer] = useState<TimerChoice>({ on: false, minutes: String(SERIES_MINUTES) });
  const [run, setRun] = useState<{
    key: number;
    items: ChoiceItem[];
    minutes: number | null;
  } | null>(null);

  const start = () => {
    const minutes = timer.on ? parseMinutes(timer.minutes) : null;
    if (timer.on && minutes === null) return;
    const seed = Math.floor(Math.random() * 2 ** 31);
    setRun({ key: seed, items: makeSeriesTest(seed).map(toItem), minutes });
    window.scrollTo({ top: 0 });
  };

  return (
    <MarketingShell plain>
      {run ? (
        <ChoiceTest
          key={run.key}
          items={run.items}
          minutes={run.minutes}
          groups={SERIES_LEVELS.map((l) => SERIES_LEVEL_NAMES[l])}
          groupHeading="By level"
          showGroup
          layout="grid"
          question="Which number comes next?"
          onRestart={start}
          onChangeTimer={() => {
            setRun(null);
            window.scrollTo({ top: 0 });
          }}
        />
      ) : (
        <Intro timer={timer} setTimer={setTimer} onStart={start} />
      )}
    </MarketingShell>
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
  const [example] = useState(() => makeSeries(makeRng(20261219), 2));
  const minutes = timer.on ? parseMinutes(timer.minutes) : null;
  return (
    <section className="mx-auto max-w-5xl px-4 py-14 sm:px-6 sm:py-20">
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-7">
          <BackLink />
          <p className={`mt-8 ${LABEL}`}>Numerical reasoning</p>
          <h1 className="mt-4 font-sans text-4xl leading-[1.1] font-semibold tracking-tight sm:text-5xl">
            Number series practice test
          </h1>
          <p className={`mt-5 text-lg leading-relaxed ${MUTED}`}>
            Many aptitude tests ask you to continue a series of numbers. Each series here follows
            one rule: find it and pick the number that comes next.
          </p>
          <Facts
            facts={[
              `${SERIES_LENGTH} series, easiest first`,
              "Six choices for each",
              "Every answer explained",
              "No sign-in, nothing saved",
            ]}
          />
          <TimerSetting
            timer={timer}
            setTimer={setTimer}
            hint={`${SERIES_MINUTES} minutes is about 45 seconds a series.`}
          />
          <StartRow onStart={onStart} disabled={timer.on && minutes === null} minutes={minutes} />
        </div>
        <div className="lg:col-span-5">
          <h2 className="font-sans text-xl font-semibold tracking-tight">How to solve them</h2>
          <ol
            className={`mt-3 list-decimal space-y-2 pl-5 text-[0.95rem] leading-relaxed ${MUTED}`}
          >
            <li>Write down the steps between the numbers: +3, +5, +7 …</li>
            <li>
              If the steps don't stay the same, look at how they change: by adding, or by doubling.
            </li>
            <li>Big jumps often mean multiplying: try ×2 or ×3, perhaps with a plus or minus.</li>
            <li>
              If nothing fits, the series may be two series taking turns, or each number the two
              before it added together.
            </li>
          </ol>
          <div className="mt-6 rounded-[14px] border border-border bg-card p-4">
            <p className={LABEL}>Example</p>
            <div className="mt-3">
              <SeriesRow series={example} />
            </div>
            <details className="mt-4 text-sm">
              <summary className="cursor-pointer font-semibold">Show the answer</summary>
              <ul className={`mt-2 list-disc space-y-1 pl-5 ${MUTED}`}>
                {example.rule.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            </details>
          </div>
        </div>
      </div>
    </section>
  );
}
