import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, RotateCcw } from "lucide-react";
import {
  AssignedDone,
  AssignedIntro,
  AssignedShell,
  outcomeIntegrity,
  useAssignment,
} from "@/components/aptitude/Assignment";
import { parseAssignmentSearch } from "@/lib/assessments";
import { MarketingShell } from "@/components/MarketingShell";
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
import { Facts } from "@/components/aptitude/IntroParts";
import {
  AntiCheatSetting,
  IntegrityProtectedArea,
  IntegrityReportCard,
  IntegrityStatusBar,
} from "@/components/aptitude/IntegrityGuard";
import { LanguagePicker } from "@/components/aptitude/LanguagePicker";
import { BTN_PRIMARY, BTN_SECONDARY, LABEL, MUTED } from "@/components/aptitude/PuzzleParts";
import {
  requestTestFullscreen,
  useIntegrityMonitor,
} from "@/components/aptitude/useIntegrityMonitor";
import {
  DEFAULT_INTEGRITY_SETTINGS,
  type IntegritySettings,
  type IntegritySnapshot,
} from "@/lib/aptitudeIntegrity";
import { useAptitudeLang, type Lang } from "@/lib/i18n/lang";
import { INTEGRITY_TEXT } from "@/lib/integrityText";
import {
  DEFAULT_COUNT,
  makePersonalityTest,
  MAX_COUNT,
  MIN_COUNT,
  minutesFor,
  parseCount,
  scoreTraits,
  SUGGESTED_COUNTS,
  TRAITS,
  type Item,
} from "@/lib/personalityTest";
import { statementText, TEXTS, type PersonalityText } from "@/lib/personalityText";

const TITLE = "Personality practice test — Talentloom Aptitude";
const DESCRIPTION = `Get to know the personality questionnaires used in hiring: answer ${MIN_COUNT} to ${MAX_COUNT} statements on five broad traits and see your own profile at the end. In English, Finnish, Swedish, Norwegian, Danish, Icelandic, German, Spanish or French. Free, no sign-in.`;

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
  validateSearch: parseAssignmentSearch,
  component: PersonalityTest,
});

/** How many statements one page shows. */
const PAGE = 6;

function PersonalityTest() {
  const [lang, setLang] = useAptitudeLang();
  const t = TEXTS[lang];
  const [run, setRun] = useState<{
    key: number;
    items: Item[];
    integrity: IntegritySettings;
  } | null>(null);
  // What the visitor typed, kept as text so a half-typed number can be corrected.
  const [countText, setCountText] = useState(String(DEFAULT_COUNT));
  const [integrity, setIntegrity] = useState<IntegritySettings>(DEFAULT_INTEGRITY_SETTINGS);
  const count = parseCount(countText);
  const assignment = useAssignment("personality", Route.useSearch());
  const begin = (length: number, settings: IntegritySettings) => {
    if (settings.enabled && settings.requireFullscreen) {
      void requestTestFullscreen();
    }
    const seed = Math.floor(Math.random() * 2 ** 31);
    setRun({ key: seed, items: makePersonalityTest(seed, length), integrity: settings });
    window.scrollTo({ top: 0 });
  };
  const start = () => {
    if (count === null) return;
    begin(count, integrity);
  };

  if (assignment.active) {
    return (
      <AssignedShell assignment={assignment}>
        {run ? (
          <Questionnaire
            key={run.key}
            items={run.items}
            integrity={run.integrity}
            lang={lang}
            t={t}
            onRestart={() => undefined}
            assignedDone={(items, answers, snapshot, usedMs) => (
              <div lang="en">
                <AssignedDone
                  assignment={assignment}
                  outcome={{
                    score: null,
                    total: items.length,
                    answered: answers.filter((a) => a !== null).length,
                    usedMs,
                    outOfTime: false,
                    details: {
                      lang,
                      traits: scoreTraits(items, answers).map((s) => ({
                        trait: s.trait,
                        name: TRAITS.find((x) => x.id === s.trait)?.name ?? s.trait,
                        score: s.score,
                        count: s.count,
                        inconsistent: s.inconsistent,
                      })),
                    },
                    integrity: outcomeIntegrity(snapshot),
                  }}
                />
              </div>
            )}
          />
        ) : (
          <AssignedIntro assignment={assignment} onStart={(c) => begin(c.count, c.integrity)} />
        )}
      </AssignedShell>
    );
  }

  return (
    <MarketingShell plain appMenu>
      {run ? (
        <Questionnaire
          key={run.key}
          items={run.items}
          integrity={run.integrity}
          lang={lang}
          t={t}
          onRestart={start}
        />
      ) : (
        <Intro
          lang={lang}
          setLang={setLang}
          t={t}
          onStart={start}
          countText={countText}
          setCountText={setCountText}
          integrity={integrity}
          setIntegrity={setIntegrity}
        />
      )}
    </MarketingShell>
  );
}

/** What a length means for the profile, in a sentence. */
function lengthNote(n: number, t: PersonalityText) {
  if (n === MAX_COUNT) return t.noteAll;
  if (n < TRAITS.length) return t.noteFewerThanTraits;
  const each =
    n % TRAITS.length === 0
      ? `${n / TRAITS.length}`
      : `${Math.floor(n / TRAITS.length)}–${Math.ceil(n / TRAITS.length)}`;
  return `${t.noteEach(each)} ${n < 20 ? t.noteShort : t.noteLong}`;
}

/** How many statements to answer, from 1 to 200: fewer is quicker, more gives a steadier profile. */
function LengthSetting({
  countText,
  setCountText,
  t,
}: {
  countText: string;
  setCountText: (t: string) => void;
  t: PersonalityText;
}) {
  const count = parseCount(countText);
  return (
    <fieldset className="mt-8 rounded-[14px] border border-border bg-card p-4">
      <legend className={`px-1 ${LABEL}`}>{t.lengthLegend}</legend>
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
            aria-label={t.countAria(MIN_COUNT, MAX_COUNT)}
            aria-invalid={count === null}
            aria-describedby="count-note"
            className="w-24 rounded-[10px] border border-border bg-background px-3 py-2 font-mono text-lg font-bold focus:border-[#e86fa6] focus:outline-none aria-[invalid=true]:border-[#c2185b]"
          />
          {t.ofMax(MAX_COUNT)}
        </label>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label={t.quickChoices}>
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
          ? t.chooseWhole(MIN_COUNT, MAX_COUNT)
          : `${t.aboutMinutes(minutesFor(count))} ${lengthNote(count, t)}`}
      </p>
    </fieldset>
  );
}

function BackToTests({ t }: { t: PersonalityText }) {
  return (
    <Link
      to="/aptitude"
      className="inline-flex items-center gap-1.5 text-sm font-semibold text-foreground/70 hover:text-foreground"
    >
      <ArrowLeft className="h-4 w-4" aria-hidden />
      {t.allTests}
    </Link>
  );
}

function Intro({
  lang,
  setLang,
  t,
  onStart,
  countText,
  setCountText,
  integrity,
  setIntegrity,
}: {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: PersonalityText;
  onStart: () => void;
  countText: string;
  setCountText: (t: string) => void;
  integrity: IntegritySettings;
  setIntegrity: (next: IntegritySettings) => void;
}) {
  return (
    <section lang={lang} className="mx-auto max-w-5xl px-4 py-14 sm:px-6 sm:py-20">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <BackToTests t={t} />
        <LanguagePicker lang={lang} setLang={setLang} label={t.language} />
      </div>
      <div className="mt-8 grid gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-7">
          <p className={LABEL}>{t.label}</p>
          <h1 className="mt-4 font-sans text-4xl leading-[1.1] font-semibold tracking-tight sm:text-5xl">
            {t.title}
          </h1>
          <p className={`mt-5 text-lg leading-relaxed ${MUTED}`}>{t.intro}</p>
          <Facts facts={t.facts(MIN_COUNT, MAX_COUNT)} />
          <LengthSetting countText={countText} setCountText={setCountText} t={t} />
          <AntiCheatSetting
            settings={integrity}
            setSettings={setIntegrity}
            text={INTEGRITY_TEXT[lang]}
          />
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-4">
            <button
              type="button"
              onClick={onStart}
              className={BTN_PRIMARY}
              disabled={parseCount(countText) === null}
            >
              {t.start}
              <ArrowRight className="h-4 w-4" aria-hidden />
            </button>
          </div>
          <p
            className={`mt-8 rounded-[12px] border border-border bg-card px-4 py-3 text-sm leading-relaxed ${MUTED}`}
          >
            {t.disclaimer}
          </p>
        </div>
        <div className="lg:col-span-5">
          <h2 className="font-sans text-xl font-semibold tracking-tight">{t.tipsHeading}</h2>
          <ol
            className={`mt-3 list-decimal space-y-2 pl-5 text-[0.95rem] leading-relaxed ${MUTED}`}
          >
            {t.tips.map((tip) => (
              <li key={tip}>{tip}</li>
            ))}
          </ol>
          <h2 className="mt-8 font-sans text-xl font-semibold tracking-tight">{t.traitsHeading}</h2>
          <ul className={`mt-3 space-y-1.5 text-[0.95rem] ${MUTED}`}>
            {TRAITS.map(({ id }) => (
              <li key={id}>
                <span className="font-semibold text-foreground">{t.traits[id].name}</span>:{" "}
                {t.traits[id].high}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

function Questionnaire({
  items,
  integrity,
  lang,
  t,
  onRestart,
  assignedDone,
}: {
  items: Item[];
  integrity: IntegritySettings;
  lang: Lang;
  t: PersonalityText;
  onRestart: () => void;
  /** A questionnaire from a test package: what to show instead of the profile. */
  assignedDone?: (
    items: Item[],
    answers: (number | null)[],
    snapshot: IntegritySnapshot | null,
    usedMs: number,
  ) => React.ReactNode;
}) {
  const [startedAt] = useState(() => Date.now());
  const [finishedAt, setFinishedAt] = useState<number | null>(null);
  const [answers, setAnswers] = useState<(number | null)[]>(() => items.map(() => null));
  const [page, setPage] = useState(0);
  const [done, setDone] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [integritySnapshot, setIntegritySnapshot] = useState<IntegritySnapshot | null>(null);
  const pages = Math.ceil(items.length / PAGE);
  const onPage = items.map((it, i) => ({ it, i })).slice(page * PAGE, page * PAGE + PAGE);
  const pageDone = onPage.every(({ i }) => answers[i] !== null);
  const answeredCount = answers.filter((a) => a !== null).length;
  const top = useRef<HTMLElement>(null);

  const integrityText = INTEGRITY_TEXT[lang];
  const monitor = useIntegrityMonitor({
    testName: t.title,
    settings: integrity,
    active: !done,
    questionIndex: page,
    questionLabel: integrityText.page(page + 1),
    questionGroup: integrityText.statements(
      page * PAGE + 1,
      Math.min((page + 1) * PAGE, items.length),
    ),
    text: integrityText,
  });

  useEffect(() => {
    if (top.current && top.current.getBoundingClientRect().top < 64) {
      top.current.scrollIntoView({ block: "start" });
    }
  }, [page, done]);

  const finish = () => {
    if (integrity.enabled) {
      const outcomes = Array.from({ length: pages }, (_, p) => ({
        index: p,
        label: integrityText.page(p + 1),
        group: integrityText.statements(p * PAGE + 1, Math.min((p + 1) * PAGE, items.length)),
        correct: null,
      }));
      setIntegritySnapshot(monitor.finalize(outcomes));
    }
    setConfirming(false);
    setFinishedAt(Date.now());
    setDone(true);
  };

  if (done && assignedDone) {
    return assignedDone(items, answers, integritySnapshot, (finishedAt ?? Date.now()) - startedAt);
  }
  if (done) {
    return (
      <Profile
        items={items}
        answers={answers}
        integritySnapshot={integritySnapshot}
        lang={lang}
        t={t}
        onRestart={onRestart}
      />
    );
  }

  return (
    <section
      ref={top}
      lang={lang}
      className="mx-auto max-w-3xl scroll-mt-16 px-4 py-8 sm:px-6 sm:py-10"
    >
      <IntegrityStatusBar monitor={monitor} />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-mono text-sm font-bold">{t.page(page + 1, pages)}</p>
        <div className="flex items-center gap-3">
          <p className="text-sm text-foreground/60">{t.answered(answeredCount, items.length)}</p>
          <button type="button" className={BTN_SECONDARY} onClick={() => setConfirming(true)}>
            {t.endTest}
          </button>
        </div>
      </div>
      <div
        className="mt-3 h-1.5 overflow-hidden rounded-full bg-foreground/10"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={items.length}
        aria-valuenow={answeredCount}
        aria-label={t.answeredAria}
      >
        <div
          className="h-full bg-[#e86fa6] transition-[width]"
          style={{ width: `${(answeredCount / items.length) * 100}%` }}
        />
      </div>

      <IntegrityProtectedArea monitor={monitor}>
        <p className={`mt-6 text-sm ${MUTED}`}>{t.howWell}</p>

        <ol className="mt-4 space-y-4">
          {onPage.map(({ it, i }) => (
            <li key={i} className="rounded-[14px] border border-border bg-card p-4">
              <fieldset>
                <legend className="text-[1.02rem] font-semibold">{statementText(lang, it)}</legend>
                {/* One under another on a phone, where the longer languages' answers don't fit five across. */}
                <div className="mt-3 grid gap-1.5 sm:grid-cols-5">
                  {t.scale.map((label, v) => {
                    const picked = answers[i] === v;
                    return (
                      <label
                        key={v}
                        className={`flex cursor-pointer items-center gap-2.5 rounded-[10px] border px-3 py-2 text-sm leading-tight transition-colors sm:flex-col sm:gap-1.5 sm:px-1 sm:text-center sm:text-xs sm:hyphens-auto ${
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
            {t.previous}
          </button>
          {page < pages - 1 ? (
            <button
              type="button"
              className={BTN_PRIMARY}
              onClick={() => setPage(page + 1)}
              disabled={!pageDone}
            >
              {t.nextPage}
              <ArrowRight className="h-4 w-4" aria-hidden />
            </button>
          ) : (
            <button
              type="button"
              className={BTN_PRIMARY}
              onClick={finish}
              disabled={answeredCount < items.length}
            >
              {t.seeProfile}
              <ArrowRight className="h-4 w-4" aria-hidden />
            </button>
          )}
        </div>
        {!pageDone && <p className={`mt-3 text-right text-xs ${MUTED}`}>{t.answerAll}</p>}
      </IntegrityProtectedArea>

      <AlertDialog open={confirming} onOpenChange={setConfirming}>
        <AlertDialogContent lang={lang}>
          <AlertDialogHeader>
            <AlertDialogTitle>{t.endTitle}</AlertDialogTitle>
            <AlertDialogDescription>
              {t.endBody(answeredCount, items.length)}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t.keepGoing}</AlertDialogCancel>
            <AlertDialogAction onClick={finish}>{t.endAndSee}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}

function Profile({
  items,
  answers,
  integritySnapshot,
  lang,
  t,
  onRestart,
}: {
  items: Item[];
  answers: (number | null)[];
  integritySnapshot: IntegritySnapshot | null;
  lang: Lang;
  t: PersonalityText;
  onRestart: () => void;
}) {
  const scores = scoreTraits(items, answers);
  const answeredCount = answers.filter((a) => a !== null).length;
  const inconsistent = scores.filter((s) => s.inconsistent);
  const band = (score: number) => (score < 40 ? "low" : score > 60 ? "high" : "middle");
  const list = new Intl.ListFormat(lang, { type: "conjunction" });
  return (
    <section lang={lang} className="mx-auto max-w-3xl px-4 py-14 sm:px-6 sm:py-16">
      <p className={LABEL}>{t.profileLabel}</p>
      <h1 className="mt-4 font-sans text-4xl font-semibold tracking-tight sm:text-5xl">
        {t.profileTitle}
      </h1>
      <p className={`mt-3 text-lg leading-relaxed ${MUTED}`}>{t.profileIntro}</p>
      {answeredCount < items.length && (
        <p className="mt-4 rounded-[12px] border border-[#e86fa6]/60 bg-primary/10 px-4 py-3 text-sm leading-relaxed">
          {t.partialProfile(answeredCount, items.length)}
        </p>
      )}

      <ol className="mt-10 space-y-7">
        {scores.map((s) => {
          const trait = t.traits[s.trait];
          if (s.score === null)
            return (
              <li key={s.trait}>
                <h2 className="font-sans text-lg font-semibold tracking-tight">{trait.name}</h2>
                <p className={`mt-1 text-sm ${MUTED}`}>{t.noScore}</p>
              </li>
            );
          const b = band(s.score);
          return (
            <li key={s.trait}>
              <div className="flex items-baseline justify-between gap-3">
                <h2 className="font-sans text-lg font-semibold tracking-tight">{trait.name}</h2>
                <span className="font-mono text-sm font-bold tabular-nums">{s.score}</span>
              </div>
              <div
                className="relative mt-2 h-2.5 rounded-full bg-foreground/10"
                role="meter"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={s.score}
                aria-label={trait.name}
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
                <span className="max-w-[45%]">{trait.low}</span>
                <span className="max-w-[45%] text-right">{trait.high}</span>
              </div>
              <p className="mt-2 text-sm">
                {b === "middle"
                  ? t.middle
                  : `${b === "high" ? t.leanHigh : t.leanLow} ${b === "high" ? trait.high : trait.low}`}
              </p>
            </li>
          );
        })}
      </ol>

      {inconsistent.length > 0 && (
        <p className="mt-10 rounded-[12px] border border-[#e86fa6]/60 bg-primary/10 px-4 py-3 text-sm leading-relaxed">
          {t.inconsistent(list.format(inconsistent.map((s) => t.traits[s.trait].name)))}
        </p>
      )}

      {integritySnapshot && (
        <IntegrityReportCard
          snapshot={integritySnapshot}
          scoreSummary={INTEGRITY_TEXT[lang].statementsDone(answeredCount)}
          text={INTEGRITY_TEXT[lang]}
        />
      )}

      <p className={`mt-10 text-sm leading-relaxed ${MUTED}`}>{t.notValidated}</p>

      <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
        <button type="button" onClick={onRestart} className={BTN_PRIMARY}>
          <RotateCcw className="h-4 w-4" aria-hidden />
          {t.answerAgain}
        </button>
        <Link
          to="/aptitude"
          className="text-sm font-semibold underline decoration-foreground/30 underline-offset-4 hover:decoration-foreground"
        >
          {t.allTests}
        </Link>
      </div>
    </section>
  );
}
