import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight } from "lucide-react";
import { skillLevelColor, type SkillLevel } from "@/lib/skills";
import { MarketingShell } from "@/components/MarketingShell";
import { supabase } from "@/integrations/supabase/app-client";
import { useSession } from "@/lib/auth";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Talentloom — Better PeopleOps for everyone" },
      {
        name: "description",
        content:
          "Free PeopleOps for everyone: map and grow your people's skills, help them learn from each other, run satisfaction surveys, and match people to new opportunities.",
      },
      { property: "og:title", content: "Talentloom — Better PeopleOps for everyone" },
      {
        property: "og:description",
        content:
          "Free PeopleOps for everyone: map and grow your people's skills, help them learn from each other, run satisfaction surveys, and match people to new opportunities.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Landing,
});

/* One type system for the page: headings use the sans face (the app's h1–h4
   default is Space Mono); Space Mono is kept for small labels and numbers. */
const H2 = "font-sans text-3xl font-semibold tracking-tight sm:text-4xl";
const LABEL = "font-mono text-xs font-bold uppercase tracking-[0.12em] text-foreground/60";
const MUTED = "text-foreground/70";
const BTN_PRIMARY =
  "inline-flex items-center gap-2 rounded-[10px] border border-[#e86fa6] bg-primary px-5 py-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-[#ff8bbb]";
const TEXT_LINK =
  "inline-flex items-center gap-1.5 rounded-sm text-sm font-semibold text-foreground underline decoration-foreground/30 underline-offset-4 transition-colors hover:decoration-foreground";

type SignedInRoute =
  | "/skills"
  | "/pipeline"
  | "/org-chart"
  | "/work-and-vacations"
  | "/career-paths"
  | "/compensation"
  | "/bonus-schemes"
  | "/requisitions";

/** Where a link to an organisation page goes: the page itself, or sign-up first. */
function orgLink(hasOrganisation: boolean, to: SignedInRoute) {
  return hasOrganisation ? { to } : { to: "/auth" as const, search: { mode: "signup" as const } };
}

/** The rest of PeopleOps, listed under the four main tools. */
const MORE_CAPABILITIES: { title: string; text: string; to: SignedInRoute }[] = [
  {
    title: "Org chart",
    to: "/org-chart",
    text: "Units and supervisors at a glance: who leads what, and who reports to whom.",
  },
  {
    title: "Work and vacation times",
    to: "/work-and-vacations",
    text: "Working hours, holidays and time off, planned and approved in one calendar.",
  },
  {
    title: "Career paths",
    to: "/career-paths",
    text: "The next steps each career step can lead to, and the skills that get people there.",
  },
  {
    title: "Salaries",
    to: "/compensation",
    text: "Pay ranges and salary history for every career step and person, in one place.",
  },
  {
    title: "Bonus schemes",
    to: "/bonus-schemes",
    text: "Set up bonus schemes, link them to goals, and see what each one pays out.",
  },
  {
    title: "Careers page sync",
    to: "/requisitions",
    text: "Import the jobs on your public careers page and keep them in sync automatically.",
  },
];

function Landing() {
  const { user } = useSession();
  const profileId = user?.id ?? null;
  // Access rules return only the organisations this person can open.
  const { data: orgCount, isLoading: orgsLoading } = useQuery({
    queryKey: ["home-org-count", profileId],
    enabled: Boolean(profileId),
    queryFn: async () => {
      const { count, error } = await supabase
        .from("organizations")
        .select("id", { count: "exact", head: true });
      if (error) throw error;
      return count ?? 0;
    },
  });
  const hasOrganisation = Boolean(profileId) && (orgCount ?? 0) > 0;

  return (
    <MarketingShell plain>
      {/* Hero */}
      <section className="mx-auto grid max-w-6xl gap-12 px-4 pt-14 pb-16 sm:px-6 sm:pt-20 sm:pb-24 xl:grid-cols-12 xl:items-center xl:gap-14">
        <div className="xl:col-span-5">
          <p className={LABEL}>Free PeopleOps software</p>
          <h1 className="mt-4 max-w-3xl font-sans text-[2.5rem] leading-[1.05] font-semibold tracking-tight sm:text-6xl xl:text-[3.25rem]">
            Know who knows what, and who could learn it from whom.
          </h1>
          <p className={`mt-6 max-w-xl text-lg leading-relaxed ${MUTED}`}>
            Talentloom maps the skills in your organisation and pairs people up to teach and learn
            them. It also runs your surveys and hiring, and keeps the org chart, working times,
            career paths and pay in the same place.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
            <Link
              {...orgLink(hasOrganisation, "/skills")}
              className={`${BTN_PRIMARY} ${orgsLoading ? "invisible" : ""}`}
            >
              {hasOrganisation ? "Go to Skills" : "Create organisation"}
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
            <Link to="/docs" className={TEXT_LINK}>
              Read the user guide
            </Link>
          </div>
        </div>
        <div className="xl:col-span-7">
          <SkillsWindow />
        </div>
      </section>

      {/* The four main tools */}
      <section className="border-t border-border" aria-labelledby="tools-heading">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
          <h2 id="tools-heading" className={H2}>
            What you can do with it
          </h2>
          <ol className="mt-10 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
            <ToolItem
              n="01"
              title="Multilearning"
              text="Map your people's skills, pair them up to learn from each other, and make your organisation more adaptable as know-how spreads."
              link={{
                ...orgLink(hasOrganisation, "/skills"),
                label: hasOrganisation ? "Go to Skills" : "Create organisation",
                hidden: orgsLoading,
              }}
            />
            <ToolItem
              n="02"
              title="Surveys"
              text="Run engagement surveys, or any survey, over time. Respondents see their earlier answers, so you see real change instead of noise."
              link={{ to: "/pulse", label: "Explore Pulse" }}
            />
            <ToolItem
              n="03"
              title="Hiring"
              text="Post positions, follow every candidate through your own flow, and decide together with your team."
              link={{
                ...orgLink(hasOrganisation, "/pipeline"),
                label: hasOrganisation ? "Go to candidate flow" : "Start hiring",
                hidden: orgsLoading,
              }}
            />
            <ToolItem
              n="04"
              title="Find a job"
              text="Looking for work? Find open positions, apply in minutes, and keep track of your applications."
              link={{ to: "/apply", label: "Explore open positions" }}
            />
          </ol>

          <div className="mt-16 border-t border-border pt-8">
            <h3 className={LABEL}>Also in Talentloom</h3>
            <ul className="mt-6 grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
              {MORE_CAPABILITIES.map(({ title, text, to }) => (
                <li key={title}>
                  <Link {...orgLink(hasOrganisation, to)} className="group block rounded-[8px]">
                    <span className="flex items-center gap-1.5 font-semibold underline-offset-4 group-hover:underline">
                      {title}
                      <ArrowRight
                        className="h-3.5 w-3.5 opacity-0 transition-opacity group-hover:opacity-100"
                        aria-hidden
                      />
                    </span>
                    <span className={`mt-1 block text-sm leading-relaxed ${MUTED}`}>{text}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <SkillsSection hasOrganisation={hasOrganisation} loading={orgsLoading} />
      <PulseSection />
      <HiringSection hasOrganisation={hasOrganisation} loading={orgsLoading} />
      <FaqSection />
    </MarketingShell>
  );
}

type ToolLink = (
  { to: "/pulse" | "/apply" | SignedInRoute } | { to: "/auth"; search: { mode: "signup" } }
) & { label: string; hidden?: boolean };

function ToolItem({
  n,
  title,
  text,
  link,
}: {
  n: string;
  title: string;
  text: string;
  link: ToolLink;
}) {
  const { label, hidden, ...target } = link;
  return (
    <li className="flex flex-col border-t-2 border-foreground pt-5">
      <span className="font-mono text-sm text-foreground/60" aria-hidden>
        {n}
      </span>
      <h3 className="mt-3 font-sans text-xl font-semibold tracking-tight">{title}</h3>
      <p className={`mt-2 flex-1 text-[0.95rem] leading-relaxed ${MUTED}`}>{text}</p>
      <Link {...target} className={`${TEXT_LINK} mt-5 self-start ${hidden ? "invisible" : ""}`}>
        {label}
        <ArrowRight className="h-3.5 w-3.5" aria-hidden />
      </Link>
    </li>
  );
}

/* ---------- Product preview: skill cards as they look in the app ---------- */

/** A small skill card as it looks in the app: who has the skill, at what level, and who learns together. */
const SAMPLE: { skill: string; people: { name: string; level: SkillLevel; pair?: number }[] }[] = [
  {
    skill: "Facilitation",
    people: [
      { name: "Aino", level: 4, pair: 1 },
      { name: "Mikko", level: 3 },
      { name: "Sara", level: 2, pair: 1 },
      { name: "Leo", level: 1 },
    ],
  },
  {
    skill: "Coaching",
    people: [
      { name: "Mikko", level: 4, pair: 1 },
      { name: "Elina", level: 3 },
      { name: "Leo", level: 1, pair: 1 },
    ],
  },
  {
    skill: "Data analysis",
    people: [
      { name: "Sara", level: 4, pair: 1 },
      { name: "Juho", level: 3, pair: 2 },
      { name: "Aino", level: 2, pair: 1 },
      { name: "Elina", level: 1, pair: 2 },
    ],
  },
];
const SAMPLE_LEVELS = ["", "Novice", "Basic", "Advanced", "Master"];

function SampleSkillCard({ skill, people }: (typeof SAMPLE)[number]) {
  const pairs = [...new Set(people.map((p) => p.pair).filter((p): p is number => !!p))];
  return (
    <div className="flex h-full flex-col rounded-[10px] border border-border bg-card p-3.5">
      <div className="flex items-baseline justify-between gap-2">
        <p className="truncate text-sm font-semibold">{skill}</p>
        <span className="shrink-0 text-xs text-foreground/60">{people.length} people</span>
      </div>
      <ul className="mt-3 flex-1 space-y-1.5">
        {people.map((p) => (
          <li key={p.name} className="flex items-center justify-between gap-2 text-sm">
            <span className="flex items-center gap-1">
              {p.name}
              {p.pair && (
                <span className="rounded bg-foreground/10 px-1 text-[10px] font-semibold">
                  {p.pair}
                </span>
              )}
            </span>
            <span
              className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${skillLevelColor(p.level)}`}
            >
              {SAMPLE_LEVELS[p.level]}
            </span>
          </li>
        ))}
      </ul>
      <div className="mt-3 space-y-1 border-t border-dashed border-border pt-3 text-xs">
        <p className="font-semibold text-foreground/60">Learning with</p>
        {pairs.map((n) => (
          <p key={n} className="flex flex-wrap items-center gap-1">
            <span className="rounded bg-foreground/10 px-1 font-semibold">{n}</span>
            {people
              .filter((p) => p.pair === n)
              .map((p) => (
                <span key={p.name} className="rounded-full bg-secondary px-2 py-0.5">
                  {p.name}
                </span>
              ))}
          </p>
        ))}
      </div>
    </div>
  );
}

/** The skill cards framed as an app window. */
function SkillsWindow() {
  return (
    <figure className="overflow-hidden rounded-[14px] border border-foreground/15 bg-[#f7f5ee] shadow-[0_24px_48px_-24px_rgba(0,0,0,0.25)]">
      <div className="flex items-center gap-3 border-b border-foreground/10 bg-card px-4 py-2.5">
        <span className="flex gap-1.5" aria-hidden>
          <span className="h-2.5 w-2.5 rounded-full bg-foreground/15" />
          <span className="h-2.5 w-2.5 rounded-full bg-foreground/15" />
          <span className="h-2.5 w-2.5 rounded-full bg-foreground/15" />
        </span>
        <span className="text-sm font-semibold">Skills</span>
        <span className="ml-auto text-xs text-foreground/60">6 people · 3 skills</span>
      </div>
      <div className="grid gap-3 p-3 sm:grid-cols-3 sm:p-4">
        {SAMPLE.map((c, i) => (
          <div key={c.skill} className={i === 2 ? "hidden sm:block" : ""}>
            <SampleSkillCard {...c} />
          </div>
        ))}
      </div>
      <figcaption className="sr-only">
        Example skill cards from the Skills page: each skill lists who has it and at which level,
        and which people learn it together.
      </figcaption>
    </figure>
  );
}

/* ---------- Skills ---------- */

const SKILL_FEATURES = [
  {
    t: "Map who knows what",
    d: "Everyone lists their skills with a level from Novice to Master, in your organisation's own words. Every skill is in one place, colour-coded by level.",
  },
  {
    t: "Pair people up to learn",
    d: "Drag one name onto another to pair people to teach and learn a skill: the one who knows it best and the one who wants to grow, side by side.",
  },
  {
    t: "Teams that learn from each other",
    d: "See which skills each team has and how deep they go, then set up learning across teams. Map their state and progress with Org Topologies.",
  },
  {
    t: "A skill list that stays tidy",
    d: "Existing skills are suggested as you type, and look-alikes such as Workshop and Workshops, or Ratsastaminen and Ratsastus, are offered for merging.",
  },
];

function SkillsSection({
  hasOrganisation,
  loading,
}: {
  hasOrganisation: boolean;
  loading: boolean;
}) {
  return (
    <section className="border-t border-border" aria-labelledby="skills-heading">
      <div className="mx-auto grid max-w-6xl gap-12 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className={LABEL}>Skills and multilearning</p>
          <h2 id="skills-heading" className={`mt-4 ${H2}`}>
            Grow what your people know
          </h2>
          <p className={`mt-5 leading-relaxed ${MUTED}`}>
            Know-how is scattered across every organisation. Talentloom makes it visible: who has
            which skill, how well, and who could learn it from whom. People and teams with many
            skills are what make an organisation truly agile.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
            <Link
              {...orgLink(hasOrganisation, "/skills")}
              className={`${BTN_PRIMARY} ${loading ? "invisible" : ""}`}
            >
              {hasOrganisation ? "Open Skills" : "Start mapping skills"}
            </Link>
            <Link to="/docs" hash="skills" className={TEXT_LINK}>
              How skills work
            </Link>
          </div>
        </div>
        <ol className="grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:col-span-7 lg:pt-10">
          {SKILL_FEATURES.map((f, i) => (
            <li key={f.t} className="border-t border-border pt-4">
              <span className="font-mono text-sm text-foreground/60" aria-hidden>
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-2 font-sans text-lg font-semibold tracking-tight">{f.t}</h3>
              <p className={`mt-1.5 text-[0.95rem] leading-relaxed ${MUTED}`}>{f.d}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ---------- Pulse ---------- */

const PULSE_ROUNDS = [
  { round: 4, date: "Nov 3, 2026", answer: "4 / 5 — Weekly planning made priorities clear." },
  { round: 3, date: "Aug 4, 2026", answer: "3 / 5 — Better, but goals still change mid-sprint." },
  { round: 2, date: "May 5, 2026", answer: "2 / 5" },
];
const PULSE_TREND = [2, 2, 3, 4];

/** A rating question with the respondent's answer history, as Pulse shows it. */
function PulsePreview() {
  const w = 300;
  const x = (i: number) => 24 + (i * (w - 48)) / (PULSE_TREND.length - 1);
  const y = (v: number) => 92 - (v - 1) * 17;
  return (
    <figure className="rounded-[14px] border border-foreground/15 bg-card p-5 shadow-[0_24px_48px_-24px_rgba(0,0,0,0.25)] sm:p-6">
      <p className="text-xs font-medium text-foreground/60">Question 3 of 8</p>
      <p className="mt-1 font-semibold">I know what is expected of me at work.</p>
      <div className="mt-4 flex gap-1.5" aria-hidden>
        {[1, 2, 3, 4, 5].map((n) => (
          <span
            key={n}
            className={`grid h-9 flex-1 place-items-center rounded-[8px] border text-sm font-semibold ${n === 4 ? "border-[#e86fa6] bg-primary" : "border-border"}`}
          >
            {n}
          </span>
        ))}
      </div>
      <div className="mt-5 border-t border-border pt-4">
        <div className="mb-2 flex items-baseline justify-between">
          <p className="text-sm font-semibold">Your earlier answers</p>
          <p className="text-xs text-foreground/60">Newest first</p>
        </div>
        <svg viewBox={`0 0 ${w} 120`} className="h-28 w-full" aria-hidden>
          {[1, 3, 5].map((n) => (
            <g key={n}>
              <line
                x1="24"
                x2={w - 24}
                y1={y(n)}
                y2={y(n)}
                className="stroke-border"
                strokeDasharray="3 5"
              />
              <text x="4" y={y(n) + 4} className="fill-foreground/60" fontSize="11">
                {n}
              </text>
            </g>
          ))}
          <polyline
            points={PULSE_TREND.map((v, i) => `${x(i)},${y(v)}`).join(" ")}
            fill="none"
            className="stroke-primary"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {PULSE_TREND.map((v, i) => (
            <g key={i}>
              <circle
                cx={x(i)}
                cy={y(v)}
                r={i === PULSE_TREND.length - 1 ? 6 : 4}
                className="fill-primary stroke-card"
                strokeWidth="2"
              />
              <text
                x={x(i)}
                y="114"
                textAnchor="middle"
                className="fill-foreground/60"
                fontSize="11"
              >
                R{i + 1}
              </text>
            </g>
          ))}
        </svg>
        <ol className="relative mt-3 ml-2 border-l-2 border-border pl-5">
          {PULSE_ROUNDS.map((r, i) => (
            <li
              key={r.round}
              className={`relative pb-3 last:pb-0 ${i > 0 ? "text-foreground/65" : ""}`}
            >
              <span
                aria-hidden
                className={`absolute -left-[27px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-card ${i === 0 ? "bg-primary" : "bg-foreground/30"}`}
              />
              <p className="flex flex-wrap items-center gap-x-2 text-xs">
                <span className={i === 0 ? "font-bold" : "font-medium"}>Round {r.round}</span>
                <span className="text-foreground/60">{r.date}</span>
              </p>
              <p className={`mt-0.5 text-sm ${i === 0 ? "font-medium" : ""}`}>{r.answer}</p>
            </li>
          ))}
        </ol>
      </div>
      <figcaption className="sr-only">
        Example Pulse survey question. Under the rating, the respondent sees their own earlier
        answers: 2, 2, 3 and now 4 out of 5.
      </figcaption>
    </figure>
  );
}

function PulseSection() {
  return (
    <section
      className="border-t border-border bg-foreground/[0.025]"
      aria-labelledby="pulse-heading"
    >
      <div className="mx-auto grid max-w-6xl gap-12 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-12 lg:items-center">
        <div className="lg:order-2 lg:col-span-6 lg:col-start-7">
          <p className={LABEL}>Talentloom Pulse</p>
          <h2 id="pulse-heading" className={`mt-4 ${H2}`}>
            Ask again next quarter, and see what changed
          </h2>
          <p className={`mt-5 leading-relaxed ${MUTED}`}>
            Pulse runs engagement surveys, or any other survey, in rounds over time, and structured
            interviews too. When people answer, they see what they said last time, so each answer is
            measured against their own baseline rather than their mood that day.
          </p>
          <div className="mt-8">
            <Link to="/pulse" className={BTN_PRIMARY}>
              Explore Pulse
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>
        </div>
        <div className="lg:order-1 lg:col-span-5">
          <PulsePreview />
        </div>
      </div>
    </section>
  );
}

/* ---------- Hiring ---------- */

const HIRING_STEPS = [
  {
    t: "Publish the positions",
    d: "Post open positions and their details for one organisation, or for several you manage.",
  },
  {
    t: "Keep every candidate moving",
    d: "See every application at a glance and share updates with your team, so good people don't disappear into a spreadsheet.",
  },
  {
    t: "Candidates keep track too",
    d: "Job seekers find positions across many hiring organisations, apply in minutes, and follow their applications in one list.",
  },
];

function HiringSection({
  hasOrganisation,
  loading,
}: {
  hasOrganisation: boolean;
  loading: boolean;
}) {
  return (
    <section className="border-t border-border" aria-labelledby="hiring-heading">
      <div className="mx-auto grid max-w-6xl gap-12 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className={LABEL}>Hiring</p>
          <h2 id="hiring-heading" className={`mt-4 ${H2}`}>
            Hiring and job seeking in one place
          </h2>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
            <Link
              {...orgLink(hasOrganisation, "/pipeline")}
              className={`${TEXT_LINK} ${loading ? "invisible" : ""}`}
            >
              {hasOrganisation ? "Go to candidate flow" : "Start hiring"}
              <ArrowRight className="h-3.5 w-3.5" aria-hidden />
            </Link>
            <Link to="/apply" className={TEXT_LINK}>
              Explore open positions
              <ArrowRight className="h-3.5 w-3.5" aria-hidden />
            </Link>
          </div>
        </div>
        <ol className="lg:col-span-7">
          {HIRING_STEPS.map((s, i) => (
            <li
              key={s.t}
              className="grid grid-cols-[3rem_1fr] gap-x-2 border-t border-border py-6 first:border-t-0 first:pt-0 last:pb-0"
            >
              <span className="font-mono text-2xl text-foreground/40" aria-hidden>
                {i + 1}
              </span>
              <div>
                <h3 className="font-sans text-lg font-semibold tracking-tight">{s.t}</h3>
                <p className={`mt-1.5 leading-relaxed ${MUTED}`}>{s.d}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ---------- FAQ ---------- */

const FAQ = [
  {
    q: "Is my data shared with other organisations?",
    a: "No. Each organisation is kept separate from the others, though a person on the hiring side can belong to several organisations.",
  },
  {
    q: "Who can see my skills?",
    a: "Only the people in the same organisation. Each organisation keeps its own list of your skills and levels.",
  },
  {
    q: "Do you integrate with LinkedIn or job boards?",
    a: "Not yet. Import via CSV works today, and Careers page sync brings in the jobs from your public careers page.",
  },
  {
    q: "What sign-in methods are supported?",
    a: "Your email address, with a code we send you to confirm it's you (there is no password), or Continue with Google.",
  },
];

function FaqSection() {
  return (
    <section className="border-t border-border" aria-labelledby="faq-heading">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <h2 id="faq-heading" className={H2}>
            Questions
          </h2>
          <p className={`mt-4 leading-relaxed ${MUTED}`}>
            More answers in the{" "}
            <Link
              to="/docs"
              className="font-semibold text-foreground underline decoration-foreground/30 underline-offset-4 hover:decoration-foreground"
            >
              user guide
            </Link>
            .
          </p>
        </div>
        <Accordion type="single" collapsible className="border-t border-border lg:col-span-7">
          {FAQ.map((item) => (
            <AccordionItem key={item.q} value={item.q} className="border-border">
              <AccordionTrigger className="py-5 font-sans text-base font-semibold">
                {item.q}
              </AccordionTrigger>
              <AccordionContent className={`text-[0.95rem] leading-relaxed ${MUTED}`}>
                {item.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
