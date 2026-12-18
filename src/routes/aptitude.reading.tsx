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
import { parseAssignmentSearch } from "@/lib/assessments";
import { LanguagePicker } from "@/components/aptitude/LanguagePicker";
import { UI_TEXT } from "@/components/aptitude/uiText";
import { requestTestFullscreen } from "@/components/aptitude/useIntegrityMonitor";
import { DEFAULT_INTEGRITY_SETTINGS, type IntegritySettings } from "@/lib/aptitudeIntegrity";
import { useAptitudeLang, type Lang } from "@/lib/i18n/lang";
import { INTEGRITY_TEXT } from "@/lib/integrityText";
import { TEXTS as PERSONALITY_TEXT } from "@/lib/personalityText";
import {
  makeReadingTest,
  READING_MINUTES,
  READING_PASSAGES,
  type Passage,
} from "@/lib/readingTest";
import { READING_TEXT, translatePassage, type ReadingText } from "@/lib/readingText";

const TITLE = "Reading comprehension practice test — Talentloom Aptitude";
const DESCRIPTION =
  "Practise reading comprehension for aptitude tests: short texts and statements that are true, false, or that the text can't tell. In English, Finnish, Swedish, Norwegian, Danish, Icelandic, German, Spanish or French. Free, no sign-in.";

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
  validateSearch: parseAssignmentSearch,
  component: ReadingTest,
});

const toItems = (passages: Passage[], t: ReadingText): ChoiceItem[] =>
  passages.flatMap((p) =>
    p.statements.map((s) => ({
      group: p.title,
      passage: { title: p.title, paragraphs: p.paragraphs },
      prompt: (
        <p>
          <span className={`block text-sm ${MUTED}`}>{t.statementLabel}</span>
          <span className="font-semibold">{s.text}</span>
        </p>
      ),
      options: [...t.verdicts],
      answer: s.verdict,
      explanation: [`${t.verdicts[s.verdict]}: ${t.meanings[s.verdict]}`, s.why],
    })),
  );

function ReadingTest() {
  const [lang, setLang] = useAptitudeLang();
  const [timer, setTimer] = useState<TimerChoice>({ on: false, minutes: String(READING_MINUTES) });
  const [integrity, setIntegrity] = useState<IntegritySettings>(DEFAULT_INTEGRITY_SETTINGS);
  const [run, setRun] = useState<{
    key: number;
    /** The language the test was started in; it stays the same to the end. */
    lang: Lang;
    passages: Passage[];
    items: ChoiceItem[];
    minutes: number | null;
    integrity: IntegritySettings;
  } | null>(null);

  const assignment = useAssignment("reading", Route.useSearch());

  const begin = (minutes: number | null, settings: IntegritySettings, count: number) => {
    if (settings.enabled && settings.requireFullscreen) {
      void requestTestFullscreen();
    }
    const seed = Math.floor(Math.random() * 2 ** 31);
    const passages = makeReadingTest(seed, count).map((p) => translatePassage(lang, p));
    setRun({
      key: seed,
      lang,
      passages,
      items: toItems(passages, READING_TEXT[lang]),
      minutes,
      integrity: { ...settings },
    });
    window.scrollTo({ top: 0 });
  };
  const start = () => {
    const minutes = timer.on ? parseMinutes(timer.minutes) : null;
    if (timer.on && minutes === null) return;
    begin(minutes, integrity, READING_PASSAGES);
  };

  const test = (r: NonNullable<typeof run>) => (
    <div lang={r.lang}>
      <ChoiceTest
        key={r.key}
        testName={READING_TEXT[r.lang].title}
        integrity={r.integrity}
        items={r.items}
        minutes={r.minutes}
        groups={r.passages.map((p) => p.title)}
        groupHeading={READING_TEXT[r.lang].byText}
        layout="list"
        question={READING_TEXT[r.lang].question}
        text={UI_TEXT[r.lang]}
        integrityText={INTEGRITY_TEXT[r.lang]}
        onRestart={start}
        onChangeTimer={() => {
          setRun(null);
          window.scrollTo({ top: 0 });
        }}
        assignedDone={
          assignment.active
            ? (res) => (
                <div lang="en">
                  <AssignedDone
                    assignment={assignment}
                    outcome={choiceOutcome(res, { lang: r.lang })}
                  />
                </div>
              )
            : undefined
        }
      />
    </div>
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
          lang={lang}
          setLang={setLang}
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
  lang,
  setLang,
  timer,
  setTimer,
  integrity,
  setIntegrity,
  onStart,
}: {
  lang: Lang;
  setLang: (l: Lang) => void;
  timer: TimerChoice;
  setTimer: (t: TimerChoice) => void;
  integrity: IntegritySettings;
  setIntegrity: (i: IntegritySettings) => void;
  onStart: () => void;
}) {
  const t = READING_TEXT[lang];
  const ui = UI_TEXT[lang];
  const minutes = timer.on ? parseMinutes(timer.minutes) : null;
  const count = READING_PASSAGES * 4;
  return (
    <section lang={lang} className="mx-auto max-w-5xl px-4 py-14 sm:px-6 sm:py-20">
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <BackLink text={ui} />
            <LanguagePicker lang={lang} setLang={setLang} label={PERSONALITY_TEXT[lang].language} />
          </div>
          <p className={`mt-8 ${LABEL}`}>{t.label}</p>
          <h1 className="mt-4 font-sans text-4xl leading-[1.1] font-semibold tracking-tight sm:text-5xl">
            {t.title}
          </h1>
          <p className={`mt-5 text-lg leading-relaxed ${MUTED}`}>{t.intro}</p>
          <Facts facts={t.facts(READING_PASSAGES, count)} />
          <TimerSetting
            timer={timer}
            setTimer={setTimer}
            hint={t.timerHint(READING_MINUTES)}
            text={ui}
          />
          <AntiCheatSetting
            settings={integrity}
            setSettings={setIntegrity}
            text={INTEGRITY_TEXT[lang]}
          />
          <StartRow
            onStart={onStart}
            disabled={timer.on && minutes === null}
            minutes={minutes}
            text={ui}
          />
        </div>
        <div className="lg:col-span-5">
          <h2 className="font-sans text-xl font-semibold tracking-tight">{t.answersHeading}</h2>
          <dl className="mt-3 space-y-3 text-[0.95rem] leading-relaxed">
            {t.verdicts.map((v, i) => (
              <div key={v}>
                <dt className="font-semibold">{v}</dt>
                <dd className={MUTED}>{t.meanings[i]}</dd>
              </div>
            ))}
          </dl>
          <h2 className="mt-8 font-sans text-xl font-semibold tracking-tight">{t.tipsHeading}</h2>
          <ol
            className={`mt-3 list-decimal space-y-2 pl-5 text-[0.95rem] leading-relaxed ${MUTED}`}
          >
            {t.tips.map((tip) => (
              <li key={tip}>{tip}</li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
