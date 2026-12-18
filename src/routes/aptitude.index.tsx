import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { MarketingShell } from "@/components/MarketingShell";
import { PRACTICE_TESTS } from "@/components/aptitude/practiceTests";

const TITLE = "Aptitude tests — Talentloom";
const DESCRIPTION =
  "Free practice for aptitude tests used in admissions and hiring: picture puzzles, number series, a cognitive assessment, reading comprehension and personality questionnaires. No sign-in.";

export const Route = createFileRoute("/aptitude/")({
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
  component: AptitudeTests,
});

const LABEL = "font-mono text-xs font-bold uppercase tracking-[0.12em] text-foreground/60";
const MUTED = "text-foreground/70";

function AptitudeTests() {
  return (
    <MarketingShell plain appMenu>
      <section className="mx-auto max-w-5xl px-4 py-14 sm:px-6 sm:py-20">
        <p className={LABEL}>Aptitude</p>
        <h1 className="mt-4 font-sans text-4xl leading-[1.1] font-semibold tracking-tight sm:text-5xl">
          Practise for aptitude tests
        </h1>
        <p className={`mt-5 max-w-2xl text-lg leading-relaxed ${MUTED}`}>
          Choose a test to practise. Each one is free, needs no sign-in, is new every time you take
          it, and supports an optional anti-cheat &amp; integrity mode with a summary report at the
          end.
        </p>

        <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {PRACTICE_TESTS.map((t) => (
            <li
              key={t.name}
              className={`flex flex-col rounded-[14px] border bg-card p-5 ${
                t.to ? "border-foreground/25" : "border-border"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <h2 className="font-sans text-xl font-semibold tracking-tight">{t.name}</h2>
                {!t.to && (
                  <span className="shrink-0 rounded-full border border-border px-2.5 py-0.5 font-mono text-[0.7rem] font-bold uppercase tracking-[0.08em] text-foreground/60">
                    Coming soon
                  </span>
                )}
              </div>
              {t.text && <p className={`mt-2 text-[0.95rem] leading-relaxed ${MUTED}`}>{t.text}</p>}
              {t.facts && (
                <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-foreground/65">
                  {t.facts.map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
              )}
              <div className="mt-auto pt-5">
                {t.to ? (
                  <Link
                    to={t.to}
                    className="inline-flex items-center gap-2 rounded-[10px] border border-[#e86fa6] bg-primary px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-[#ff8bbb]"
                  >
                    Start practising
                    <ArrowRight className="h-4 w-4" aria-hidden />
                  </Link>
                ) : (
                  <p className="text-sm text-foreground/55">Not ready yet.</p>
                )}
              </div>
            </li>
          ))}
        </ul>

        <section className="mt-14 rounded-[14px] border border-[#e86fa6]/50 bg-[#e86fa6]/10 p-6 sm:p-8">
          <p className={LABEL}>For employers and recruiters</p>
          <h2 className="mt-3 font-sans text-2xl leading-tight font-semibold tracking-tight sm:text-3xl">
            Use these tests in real assessments
          </h2>
          <p className={`mt-4 max-w-3xl leading-relaxed ${MUTED}`}>
            Create a free Talentloom account and send the tests to your candidates as a test
            package. Choose the tests, their length, time limit and anti-cheat checks, and give each
            person a personal link. They need no account, take each test once in one go, and don't
            see the answers. You see everyone's scores, times, personality profiles and integrity
            reports side by side, for a position or on their own.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link
              to="/auth"
              search={{ mode: "signup" }}
              className="inline-flex items-center gap-2 rounded-[10px] border border-[#e86fa6] bg-primary px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-[#ff8bbb]"
            >
              Create a free account
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
            <Link
              to="/docs"
              hash="test-packages"
              className="inline-flex items-center gap-2 rounded-[10px] border border-foreground/25 px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-foreground/5"
            >
              How test packages work
            </Link>
          </div>
        </section>

        <p
          className={`mt-12 max-w-2xl rounded-[12px] border border-border bg-card px-4 py-3 text-sm leading-relaxed ${MUTED}`}
        >
          Talentloom has no connection to Mensa, to Assessio, the maker of Matrigma, to The
          Predictive Index, or to any other test maker. The tests here are made by Talentloom for
          practice; they are not the real tests and don't give an IQ.
        </p>
      </section>
    </MarketingShell>
  );
}
