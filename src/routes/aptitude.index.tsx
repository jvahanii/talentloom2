import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { MarketingShell } from "@/components/MarketingShell";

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

type Test = {
  name: string;
  /** What the test is like, in a line; none yet for a test still being made. */
  text?: string;
  facts?: string[];
  /** The test's page, once it is ready. */
  to?:
    | "/aptitude/matrix-reasoning"
    | "/aptitude/matrigma"
    | "/aptitude/number-series"
    | "/aptitude/reading"
    | "/aptitude/personality"
    | "/aptitude/cognitive"
    | "/aptitude/serpentine-sequence";
};

/** The tests, ready ones first. A test without `to` shows as coming soon. */
const TESTS: Test[] = [
  {
    name: "Matrix reasoning",
    text: "Picture matrix puzzles, a classic of reasoning and IQ tests such as Mensa's admission test in Finland: find the rule in a grid of nine pictures and pick the missing one.",
    facts: ["45 puzzles", "Six choices each", "Timer if you want one"],
    to: "/aptitude/matrix-reasoning",
  },
  {
    name: "Matrigma",
    text: "Picture matrix puzzles like those in Matrigma, a reasoning test employers use when hiring. The puzzles adapt: right answers make the next one harder.",
    facts: ["15 puzzles", "Adapts to you", "Real time limits if you want them"],
    to: "/aptitude/matrigma",
  },
  {
    name: "Number series",
    text: "Find the next number in a series, or for a harder test the next two. Number series are a common part of numerical reasoning in aptitude tests.",
    facts: ["20 series", "Find 1 or 2 numbers", "Every answer explained"],
    to: "/aptitude/number-series",
  },
  {
    name: "Reading comprehension",
    text: "Read short texts and decide whether each statement is true, false, or something the text can't tell.",
    facts: ["4 texts", "16 statements", "Every answer explained", "9 languages"],
    to: "/aptitude/reading",
  },
  {
    name: "Cognitive assessment",
    text: "A fast mix of word, number and pattern questions in the format of the PI Cognitive Assessment that many employers use: answer as many as you can in 12 minutes.",
    facts: ["50 questions", "Verbal, numerical, abstract", "Every answer explained"],
    to: "/aptitude/cognitive",
  },
  {
    name: "Personality",
    text: "Get to know the personality questionnaires employers use: say how well statements describe you and see your profile on five traits.",
    facts: ["1 to 200 statements", "Your choice of length", "No right answers", "9 languages"],
    to: "/aptitude/personality",
  },
  {
    name: "Serpentine sequence puzzle",
    text: "A winding row of figures whose shape, colour, size and dot each follow a rule of their own: they repeat, come in runs, go there and back, grow, or go with each other. Work out the rules and pick the figures that come next.",
    facts: ["5 to 100 puzzles", "Six kinds of rule", "8 choices", "Every answer explained"],
    to: "/aptitude/serpentine-sequence",
  },
];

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
          {TESTS.map((t) => (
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
