import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { MarketingShell } from "@/components/MarketingShell";
import { ChoiceTest, type ChoiceItem } from "@/components/aptitude/ChoiceTest";
import { BackLink, Facts, StartRow } from "@/components/aptitude/IntroParts";
import { LABEL, MUTED } from "@/components/aptitude/PuzzleParts";
import { TimerSetting } from "@/components/aptitude/TimerSetting";
import { parseMinutes, type TimerChoice } from "@/components/aptitude/timing";
import { AntiCheatSetting } from "@/components/aptitude/IntegrityGuard";
import {
  AssignedDone,
  AssignedIntro,
  AssignedShell,
  choiceOutcome,
  useAssignment,
} from "@/components/aptitude/Assignment";
import { parseAssignmentSearch, pickSpread } from "@/lib/assessments";
import { requestTestFullscreen } from "@/components/aptitude/useIntegrityMonitor";
import { DEFAULT_INTEGRITY_SETTINGS, type IntegritySettings } from "@/lib/aptitudeIntegrity";
import {
  AREA_NAMES,
  AREAS,
  COGNITIVE_LENGTH,
  COGNITIVE_MINUTES,
  makeCognitiveTest,
  type CognitiveItem,
} from "@/lib/cognitiveTest";

const TITLE = "Cognitive assessment practice test — Talentloom Aptitude";
const DESCRIPTION =
  "Practise for a timed cognitive ability test like the PI Cognitive Assessment: 50 mixed verbal, numerical and abstract questions in 12 minutes, every answer explained. Free, no sign-in.";

export const Route = createFileRoute("/aptitude/cognitive")({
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
  component: CognitiveTest,
});

/** A question: statements to reason from, the question, and a row of numbers, letters or arrows. */
function Prompt({ item }: { item: CognitiveItem }) {
  return (
    <div>
      {item.premises && (
        <ul className="mb-4 space-y-1 rounded-[10px] border border-foreground/25 bg-card px-4 py-3 font-semibold">
          {item.premises.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      )}
      <p className="font-semibold">{item.question}</p>
      {item.row && (
        <ol className="mt-4 flex flex-wrap items-center gap-2" aria-label={item.row.join(", ")}>
          {item.row.map((x, i) => (
            <li
              key={i}
              className="grid min-w-12 place-items-center rounded-[10px] border border-foreground/25 bg-card px-3 py-2.5 font-mono text-xl font-bold tabular-nums"
            >
              {x}
            </li>
          ))}
          <li
            aria-hidden
            className="grid min-w-12 place-items-center rounded-[10px] border border-dashed border-[#e86fa6] bg-primary/15 px-3 py-2.5 font-mono text-xl font-bold text-foreground/45"
          >
            ?
          </li>
        </ol>
      )}
    </div>
  );
}

const toItem = (it: CognitiveItem): ChoiceItem => ({
  group: AREA_NAMES[it.area],
  prompt: <Prompt item={it} />,
  options: it.options,
  answer: it.answer,
  explanation: it.explanation,
});

function CognitiveTest() {
  const [timer, setTimer] = useState<TimerChoice>({
    on: false,
    minutes: String(COGNITIVE_MINUTES),
  });
  const [integrity, setIntegrity] = useState<IntegritySettings>(DEFAULT_INTEGRITY_SETTINGS);
  const [run, setRun] = useState<{
    key: number;
    items: ChoiceItem[];
    minutes: number | null;
    integrity: IntegritySettings;
  } | null>(null);

  const assignment = useAssignment("cognitive", Route.useSearch());

  const begin = (minutes: number | null, settings: IntegritySettings, count: number) => {
    if (settings.enabled && settings.requireFullscreen) {
      void requestTestFullscreen();
    }
    const seed = Math.floor(Math.random() * 2 ** 31);
    setRun({
      key: seed,
      items: pickSpread(makeCognitiveTest(seed), count).map(toItem),
      minutes,
      integrity: { ...settings },
    });
    window.scrollTo({ top: 0 });
  };
  const start = () => {
    const minutes = timer.on ? parseMinutes(timer.minutes) : null;
    if (timer.on && minutes === null) return;
    begin(minutes, integrity, COGNITIVE_LENGTH);
  };

  const test = (r: NonNullable<typeof run>) => (
    <ChoiceTest
      key={r.key}
      testName="Cognitive assessment"
      integrity={r.integrity}
      items={r.items}
      minutes={r.minutes}
      groups={AREAS.map((a) => AREA_NAMES[a])}
      groupHeading="By area"
      showGroup
      layout="grid"
      question="Choose one answer."
      onRestart={start}
      onChangeTimer={() => {
        setRun(null);
        window.scrollTo({ top: 0 });
      }}
      assignedDone={
        assignment.active
          ? (res) => <AssignedDone assignment={assignment} outcome={choiceOutcome(res)} />
          : undefined
      }
    />
  );

  if (assignment.active) {
    return (
      <AssignedShell assignment={assignment}>
        {run ? (
          test(run)
        ) : (
          <AssignedIntro
            assignment={assignment}
            onStart={(c) => begin(c.minutes, c.integrity, c.count)}
          />
        )}
      </AssignedShell>
    );
  }

  return (
    <MarketingShell plain appMenu>
      {run ? (
        test(run)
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
  return (
    <section className="mx-auto max-w-5xl px-4 py-14 sm:px-6 sm:py-20">
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-7">
          <BackLink />
          <p className={`mt-8 ${LABEL}`}>Cognitive ability</p>
          <h1 className="mt-4 font-sans text-4xl leading-[1.1] font-semibold tracking-tight sm:text-5xl">
            Cognitive assessment practice test
          </h1>
          <p className={`mt-5 text-lg leading-relaxed ${MUTED}`}>
            Some employers ask candidates to take a short, fast cognitive test such as the PI
            Cognitive Assessment. It mixes word, number and pattern questions, and few people finish
            them all in time. Practise the pace here: answer as many as you can, and skip the ones
            that take too long.
          </p>
          <Facts
            facts={[
              `${COGNITIVE_LENGTH} questions, mixed`,
              "Verbal, numerical and abstract",
              "Every answer explained",
              "Optional anti-cheat mode",
            ]}
          />
          <TimerSetting
            timer={timer}
            setTimer={setTimer}
            hint={`The real test gives ${COGNITIVE_MINUTES} minutes for ${COGNITIVE_LENGTH} questions, under 15 seconds each.`}
          />
          <AntiCheatSetting settings={integrity} setSettings={setIntegrity} />
          <StartRow onStart={onStart} disabled={timer.on && minutes === null} minutes={minutes} />
          <p className={`mt-6 text-sm ${MUTED}`}>
            Talentloom has no connection to The Predictive Index. These questions are Talentloom's
            own, written in the same format for practice; they are not the real assessment and don't
            give its score.
          </p>
        </div>
        <div className="lg:col-span-5">
          <h2 className="font-sans text-xl font-semibold tracking-tight">What you'll meet</h2>
          <ul className={`mt-3 space-y-3 text-[0.95rem] leading-relaxed ${MUTED}`}>
            <li>
              <span className="font-semibold text-foreground">Verbal:</span> opposite words, word
              pairs (“hand is to glove as foot is to …”) and short logic with made-up words.
            </li>
            <li>
              <span className="font-semibold text-foreground">Numerical:</span> number series,
              everyday sums with percentages, speeds and ratios, and comparing fractions, decimals
              and percentages.
            </li>
            <li>
              <span className="font-semibold text-foreground">Abstract:</span> letter series,
              turning arrows, and the number that doesn't belong.
            </li>
          </ul>
          <h2 className="mt-8 font-sans text-xl font-semibold tracking-tight">Tips</h2>
          <ol
            className={`mt-3 list-decimal space-y-2 pl-5 text-[0.95rem] leading-relaxed ${MUTED}`}
          >
            <li>Don't get stuck: a hard question is worth the same as an easy one.</li>
            <li>Work out sums roughly first; often only one choice is near.</li>
            <li>
              In logic questions, use only what the statements say, not what you know of the world.
            </li>
          </ol>
        </div>
      </div>
    </section>
  );
}
