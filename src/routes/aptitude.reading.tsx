import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { MarketingShell } from "@/components/MarketingShell";
import { ChoiceTest, type ChoiceItem } from "@/components/aptitude/ChoiceTest";
import { BackLink, Facts, StartRow } from "@/components/aptitude/IntroParts";
import { LABEL, MUTED } from "@/components/aptitude/PuzzleParts";
import { TimerSetting } from "@/components/aptitude/TimerSetting";
import { parseMinutes, type TimerChoice } from "@/components/aptitude/timing";
import { AntiCheatSetting } from "@/components/aptitude/IntegrityGuard";
import { requestTestFullscreen } from "@/components/aptitude/useIntegrityMonitor";
import { DEFAULT_INTEGRITY_SETTINGS, type IntegritySettings } from "@/lib/aptitudeIntegrity";
import {
  makeReadingTest,
  READING_MINUTES,
  READING_PASSAGES,
  VERDICTS,
  type Passage,
} from "@/lib/readingTest";

const TITLE = "Reading comprehension practice test — Talentloom Aptitude";
const DESCRIPTION =
  "Practise reading comprehension for aptitude tests: short texts and statements that are true, false, or that the text can't tell. Free, no sign-in.";

export const Route = createFileRoute("/aptitude/reading")({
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
  component: ReadingTest,
});

const ANSWER_MEANINGS = [
  "the text says so, or it follows from what the text says.",
  "the text says something that contradicts it.",
  "the text doesn't give enough to tell either way.",
];

const toItems = (passages: Passage[]): ChoiceItem[] =>
  passages.flatMap((p) =>
    p.statements.map((s) => ({
      group: p.title,
      passage: { title: p.title, paragraphs: p.paragraphs },
      prompt: (
        <p>
          <span className={`block text-sm ${MUTED}`}>Statement</span>
          <span className="font-semibold">{s.text}</span>
        </p>
      ),
      options: [...VERDICTS],
      answer: s.verdict,
      explanation: [`${VERDICTS[s.verdict]}: ${ANSWER_MEANINGS[s.verdict]}`, s.why],
    })),
  );

function ReadingTest() {
  const [timer, setTimer] = useState<TimerChoice>({ on: false, minutes: String(READING_MINUTES) });
  const [integrity, setIntegrity] = useState<IntegritySettings>(DEFAULT_INTEGRITY_SETTINGS);
  const [run, setRun] = useState<{
    key: number;
    passages: Passage[];
    items: ChoiceItem[];
    minutes: number | null;
    integrity: IntegritySettings;
  } | null>(null);

  const start = () => {
    const minutes = timer.on ? parseMinutes(timer.minutes) : null;
    if (timer.on && minutes === null) return;
    if (integrity.enabled && integrity.requireFullscreen) {
      void requestTestFullscreen();
    }
    const seed = Math.floor(Math.random() * 2 ** 31);
    const passages = makeReadingTest(seed);
    setRun({
      key: seed,
      passages,
      items: toItems(passages),
      minutes,
      integrity: { ...integrity },
    });
    window.scrollTo({ top: 0 });
  };

  return (
    <MarketingShell plain>
      {run ? (
        <ChoiceTest
          key={run.key}
          testName="Reading comprehension"
          integrity={run.integrity}
          items={run.items}
          minutes={run.minutes}
          groups={run.passages.map((p) => p.title)}
          groupHeading="By text"
          layout="list"
          question="Is the statement true, false, or can't you say from the text?"
          onRestart={start}
          onChangeTimer={() => {
            setRun(null);
            window.scrollTo({ top: 0 });
          }}
        />
      ) : (
        <Intro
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
  setIntegrity: (i: IntegritySettings) => void;
  onStart: () => void;
}) {
  const minutes = timer.on ? parseMinutes(timer.minutes) : null;
  const count = READING_PASSAGES * 4;
  return (
    <section className="mx-auto max-w-5xl px-4 py-14 sm:px-6 sm:py-20">
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-7">
          <BackLink />
          <p className={`mt-8 ${LABEL}`}>Verbal reasoning</p>
          <h1 className="mt-4 font-sans text-4xl leading-[1.1] font-semibold tracking-tight sm:text-5xl">
            Reading comprehension practice test
          </h1>
          <p className={`mt-5 text-lg leading-relaxed ${MUTED}`}>
            Read a short text, then decide about each statement: is it true, false, or can't you say
            from the text? This is a common way aptitude tests check careful reading.
          </p>
          <Facts
            facts={[
              `${READING_PASSAGES} short texts, ${count} statements`,
              "True, False or Cannot say",
              "Every answer explained",
              "Optional anti-cheat mode",
            ]}
          />
          <TimerSetting
            timer={timer}
            setTimer={setTimer}
            hint={`${READING_MINUTES} minutes is about a minute a statement.`}
          />
          <AntiCheatSetting settings={integrity} setSettings={setIntegrity} />
          <StartRow onStart={onStart} disabled={timer.on && minutes === null} minutes={minutes} />
        </div>
        <div className="lg:col-span-5">
          <h2 className="font-sans text-xl font-semibold tracking-tight">The three answers</h2>
          <dl className="mt-3 space-y-3 text-[0.95rem] leading-relaxed">
            {VERDICTS.map((v, i) => (
              <div key={v}>
                <dt className="font-semibold">{v}</dt>
                <dd className={MUTED}>
                  {ANSWER_MEANINGS[i].charAt(0).toUpperCase() + ANSWER_MEANINGS[i].slice(1)}
                </dd>
              </div>
            ))}
          </dl>
          <h2 className="mt-8 font-sans text-xl font-semibold tracking-tight">Tips</h2>
          <ol
            className={`mt-3 list-decimal space-y-2 pl-5 text-[0.95rem] leading-relaxed ${MUTED}`}
          >
            <li>Go only by the text, not by what you know or what seems likely.</li>
            <li>
              Watch small words: "only", "all", "most", "at least". One word can turn a statement
              false.
            </li>
            <li>
              A reason or a result the text doesn't state is "Cannot say", even when it sounds
              plausible.
            </li>
          </ol>
        </div>
      </div>
    </section>
  );
}
