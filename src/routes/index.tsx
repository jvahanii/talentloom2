import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowDown, ArrowRight, Check } from "lucide-react";
import { MarketingShell } from "@/components/MarketingShell";
import {
  AccessTable,
  CalendarPreview,
  HiringBoardPreview,
  OrgChartPreview,
  PulsePreview,
  SuiteWindow,
  TestPackagePreview,
} from "@/components/landing/ProductPreviews";
import { supabase } from "@/integrations/supabase/app-client";
import { useSession } from "@/lib/auth";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const TITLE = "Talentloom — The free HR suite";
const DESCRIPTION =
  "A free HR suite: skills and multilearning, surveys, hiring with aptitude tests, org charts and pay, people and access rights, and work and vacations, in one place.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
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
/** The inside of a section: the page's width and padding. */
const SECTION = "mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24";
/** A section the suite overview links to; the margin keeps it clear of the sticky header. */
const ANCHORED = "scroll-mt-16 border-t border-border";
const TINT = "bg-foreground/[0.025]";

type SignedInRoute =
  "/skills" | "/pipeline" | "/test-packages" | "/org-chart" | "/work-and-vacations";

/**
 * Where a link to an organisation page goes: the page itself, or sign-up first,
 * after which the new account names its organisation and lands on that page.
 */
function orgLink(hasOrganisation: boolean, to: SignedInRoute) {
  return hasOrganisation
    ? { to }
    : { to: "/auth" as const, search: { mode: "signup" as const, redirect: to } };
}

/** A link into the app: its page for members, sign-up for everyone else. */
function AppLink({
  to,
  member,
  visitor,
  hasOrganisation,
  loading,
}: {
  to: SignedInRoute;
  member: string;
  visitor: string;
  hasOrganisation: boolean;
  loading: boolean;
}) {
  return (
    <Link
      {...orgLink(hasOrganisation, to)}
      className={`${TEXT_LINK} ${loading ? "invisible" : ""}`}
    >
      {hasOrganisation ? member : visitor}
      <ArrowRight className="h-3.5 w-3.5" aria-hidden />
    </Link>
  );
}

type Org = { hasOrganisation: boolean; loading: boolean };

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
  const org: Org = {
    hasOrganisation: Boolean(profileId) && (orgCount ?? 0) > 0,
    loading: orgsLoading,
  };

  return (
    <MarketingShell plain>
      <Hero {...org} />
      <SuiteSection />
      <SkillsSection {...org} />
      <PulseSection />
      <HiringSection {...org} />
      <AptitudeSection {...org} />
      <OrgChartSection {...org} />
      <AccessSection />
      <WorkSection {...org} />
      <FaqSection />
      <StartSection {...org} />
    </MarketingShell>
  );
}

/** The main call to action: open Talentloom, or create an organisation first. */
function StartButton({ hasOrganisation, loading }: Org) {
  return (
    <Link
      {...orgLink(hasOrganisation, "/skills")}
      className={`${BTN_PRIMARY} ${loading ? "invisible" : ""}`}
    >
      {hasOrganisation ? "Open Talentloom" : "Create organisation"}
      <ArrowRight className="h-4 w-4" aria-hidden />
    </Link>
  );
}

/* ---------- Hero ---------- */

function Hero(org: Org) {
  return (
    <section className="mx-auto max-w-6xl px-4 pt-14 pb-16 sm:px-6 sm:pt-20 sm:pb-24">
      <div className="grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-12">
        <div className="lg:col-span-7">
          <p className={LABEL}>
            Skills · Surveys · Hiring · Aptitude tests · People · Pay · Time off
          </p>
          <h1 className="mt-4 font-sans text-[2.5rem] leading-[1.05] font-semibold tracking-tight sm:text-6xl">
            The complete HR suite, free for everyone.
          </h1>
        </div>
        <div className="lg:col-span-5">
          <p className={`text-lg leading-relaxed ${MUTED}`}>
            From the first interview to the next career step, in one place, with one list of people
            and one org chart. At its heart is a map of your people's skills that helps them learn
            from each other.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-4">
            <StartButton {...org} />
            <Link to="/docs" className={TEXT_LINK}>
              Read the user guide
            </Link>
          </div>
          <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm text-foreground/70">
            <li className="flex items-center gap-1.5">
              <Check className="h-4 w-4 text-[#e86fa6]" strokeWidth={3} aria-hidden />
              Free to use
            </li>
            <li className="flex items-center gap-1.5">
              <Check className="h-4 w-4 text-[#e86fa6]" strokeWidth={3} aria-hidden />
              Sign in with Google or email
            </li>
          </ul>
        </div>
      </div>
      <div className="mt-12 sm:mt-16">
        <SuiteWindow />
      </div>
    </section>
  );
}

/* ---------- The suite at a glance ---------- */

/** The parts of the suite, each with its section below: the first three in the order the page has always given them. */
const MODULES = [
  {
    title: "Skills and multilearning",
    href: "#skills",
    text: "Map who knows what, pair people up to learn from each other, follow how skills grow, and see on a career map who is ready for which step.",
  },
  {
    title: "Surveys",
    href: "#surveys",
    text: "Engagement surveys and structured interviews in rounds, with each answer compared with the person's own previous one.",
  },
  {
    title: "Hiring and aptitude tests",
    href: "#hiring",
    text: "Positions, a candidate flow from Applied to Hired, aptitude tests sent to candidates by link, hiring analytics, and a job board where people apply without an account.",
  },
  {
    title: "Org chart and pay",
    href: "#org-chart",
    text: "Org charts with units, supervisors and teams; salary history and raises; bonus schemes; and pay planned on a chart before it's real.",
  },
  {
    title: "People and access",
    href: "#people-and-access",
    text: "Everyone in one list with their teams and skills, and access rights that follow the org chart: Users, supervisors and Admins.",
  },
  {
    title: "Work and vacations",
    href: "#work-and-vacations",
    text: "One calendar of holidays and everyone's absences, each person's working week and vacation days, and a history of every change.",
  },
];

function SuiteSection() {
  return (
    <section className="border-t border-border" aria-labelledby="suite-heading">
      <div className={SECTION}>
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <h2 id="suite-heading" className={`${H2} lg:col-span-6`}>
            Everything HR, in one suite
          </h2>
          <p className={`leading-relaxed lg:col-span-6 ${MUTED}`}>
            Each part works on its own. Together they share one list of people, one org chart and
            one set of access rights.
          </p>
        </div>
        <ol className="mt-12 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {MODULES.map((m, i) => (
            <li key={m.title} className="flex flex-col border-t-2 border-foreground pt-5">
              <span className="font-mono text-sm text-foreground/60" aria-hidden>
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-3 font-sans text-xl font-semibold tracking-tight">
                <a
                  href={m.href}
                  className="group inline-flex items-center gap-1.5 rounded-sm underline-offset-4 hover:underline"
                >
                  {m.title}
                  <ArrowDown
                    className="h-4 w-4 opacity-40 transition-opacity group-hover:opacity-100"
                    aria-hidden
                  />
                </a>
              </h3>
              <p className={`mt-2 text-[0.95rem] leading-relaxed ${MUTED}`}>{m.text}</p>
            </li>
          ))}
        </ol>
        <div className="mt-14 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-[14px] border border-border bg-card px-5 py-4">
          <p className="text-[0.95rem] leading-relaxed">
            <span className="font-semibold">Looking for work?</span>{" "}
            <span className={MUTED}>
              Browse open positions from many organisations, apply in minutes and practise for
              aptitude tests, no account needed.
            </span>
          </p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <Link to="/apply" className={TEXT_LINK}>
              Explore open positions
              <ArrowRight className="h-3.5 w-3.5" aria-hidden />
            </Link>
            <Link to="/aptitude" className={TEXT_LINK}>
              Practise aptitude tests
              <ArrowRight className="h-3.5 w-3.5" aria-hidden />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Short points under a section's heading: a bold lead and a line of text, between rules. */
function PointList({ points }: { points: { t: string; d: string }[] }) {
  return (
    <ul className="mt-8 border-t border-border">
      {points.map((p) => (
        <li key={p.t} className="border-b border-border py-3.5">
          <p className="font-semibold">{p.t}</p>
          <p className={`mt-0.5 text-[0.95rem] leading-relaxed ${MUTED}`}>{p.d}</p>
        </li>
      ))}
    </ul>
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
    d: "Drag candidates from Applied to Screen, Interview and Offer, and share each position with the people who decide with you.",
  },
  {
    t: "Candidates keep track too",
    d: "Job seekers find positions from many organisations, apply in minutes without an account, and follow every application once they sign in.",
  },
];

function HiringSection(org: Org) {
  return (
    <section id="hiring" className={ANCHORED} aria-labelledby="hiring-heading">
      <div className={`${SECTION} grid gap-12 lg:grid-cols-12 lg:items-center`}>
        <div className="lg:col-span-5">
          <p className={LABEL}>Hiring</p>
          <h2 id="hiring-heading" className={`mt-4 ${H2}`}>
            Hiring and job seeking in one place
          </h2>
          <ol className="mt-8 space-y-5">
            {HIRING_STEPS.map((s, i) => (
              <li key={s.t} className="grid grid-cols-[2rem_1fr] gap-x-2">
                <span className="pt-0.5 font-mono text-sm text-foreground/50" aria-hidden>
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div>
                  <h3 className="font-sans text-base font-semibold tracking-tight">{s.t}</h3>
                  <p className={`mt-1 text-[0.95rem] leading-relaxed ${MUTED}`}>{s.d}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
            <AppLink to="/pipeline" member="Go to candidate flow" visitor="Start hiring" {...org} />
            <Link to="/apply" className={TEXT_LINK}>
              Explore open positions
              <ArrowRight className="h-3.5 w-3.5" aria-hidden />
            </Link>
          </div>
        </div>
        <div className="lg:col-span-7">
          <HiringBoardPreview />
        </div>
      </div>
    </section>
  );
}

/* ---------- Aptitude tests ---------- */

const APTITUDE_POINTS = [
  {
    t: "Seven tests, free to practise",
    d: "Picture puzzles, number series, reading comprehension, a cognitive assessment, serpentine sequences and a personality questionnaire, new every time. Anyone can practise them without signing in.",
  },
  {
    t: "Sent by personal link",
    d: "Choose the tests, their length, time limits and a deadline. Candidates need no account, and take each test once, in one go.",
  },
  {
    t: "Integrity checks on the candidate's device",
    d: "Anti-cheat mode shields the test when the candidate leaves it, and can watch the webcam and listen for other voices. No picture or sound is saved or sent, only what the checks found.",
  },
];

function AptitudeSection(org: Org) {
  return (
    <section
      id="aptitude-tests"
      className={`${ANCHORED} ${TINT}`}
      aria-labelledby="aptitude-heading"
    >
      <div className={`${SECTION} grid gap-12 lg:grid-cols-12 lg:items-center`}>
        <div className="lg:order-2 lg:col-span-5 lg:col-start-8">
          <p className={LABEL}>Aptitude tests</p>
          <h2 id="aptitude-heading" className={`mt-4 ${H2}`}>
            Send aptitude tests by link, and compare the results
          </h2>
          <p className={`mt-5 leading-relaxed ${MUTED}`}>
            Put together a package of tests for a position and give each candidate a personal link.
            Their results line up side by side: a score for each test, an overall score and place,
            and an integrity verdict for every test.
          </p>
          <PointList points={APTITUDE_POINTS} />
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
            <AppLink
              to="/test-packages"
              member="Open test packages"
              visitor="Send tests to candidates"
              {...org}
            />
            <Link to="/aptitude" className={TEXT_LINK}>
              Try a practice test
              <ArrowRight className="h-3.5 w-3.5" aria-hidden />
            </Link>
          </div>
        </div>
        <div className="lg:order-1 lg:col-span-7">
          <TestPackagePreview />
        </div>
      </div>
    </section>
  );
}

/* ---------- Org chart and pay ---------- */

const ORG_POINTS = [
  {
    t: "Compare a plan with today",
    d: "See what changes from one chart to another, and print any chart across a landscape page.",
  },
  {
    t: "Salaries and bonuses",
    d: "Each person's salary history and raises, and bonus schemes from targets and measures to each person's payout.",
  },
  {
    t: "Adjust pay by a percentage",
    d: "For one unit or the whole company, previewed on the chart before you apply it.",
  },
];

function OrgChartSection(org: Org) {
  return (
    <section id="org-chart" className={ANCHORED} aria-labelledby="org-heading">
      <div className={`${SECTION} grid gap-12 lg:grid-cols-12 lg:items-center`}>
        <div className="lg:col-span-5">
          <p className={LABEL}>Org chart and pay</p>
          <h2 id="org-heading" className={`mt-4 ${H2}`}>
            Plan the next organisation, and see what it costs
          </h2>
          <p className={`mt-5 leading-relaxed ${MUTED}`}>
            Keep today's org chart and as many planned ones as you like. Drag units and people into
            place and turn on salaries to see the cost of every unit, a month and a year. Pay
            changes on a planned chart stay a plan until you make it the active one.
          </p>
          <PointList points={ORG_POINTS} />
          <div className="mt-8">
            <AppLink
              to="/org-chart"
              member="Open the org chart"
              visitor="Try the org chart"
              {...org}
            />
          </div>
        </div>
        <div className="lg:col-span-7">
          <OrgChartPreview />
        </div>
      </div>
    </section>
  );
}

/* ---------- People and access rights ---------- */

const ACCESS_POINTS = [
  {
    t: "Two access rights",
    d: "User and Admin. Admins see and manage everything; Users see their own records.",
  },
  {
    t: "Supervising adds the rest",
    d: "Supervisors see and record the salaries, absences, skill levels and career steps of everyone below them.",
  },
  {
    t: "Positions stay with their people",
    d: "A position and its candidates are seen by Admins, by whoever opened it, and by those it is shared with.",
  },
];

function AccessSection() {
  return (
    <section
      id="people-and-access"
      className={`${ANCHORED} ${TINT}`}
      aria-labelledby="access-heading"
    >
      <div className={`${SECTION} grid gap-12 lg:grid-cols-12 lg:items-center`}>
        <div className="lg:order-2 lg:col-span-5 lg:col-start-8">
          <p className={LABEL}>People and access rights</p>
          <h2 id="access-heading" className={`mt-4 ${H2}`}>
            Access that follows your org chart
          </h2>
          <p className={`mt-5 leading-relaxed ${MUTED}`}>
            The People page lists everyone with their access, teams and skills. Who supervises whom
            comes straight from the active org chart, so there's no separate list of permissions to
            keep up to date. Each organisation sees only its own people.
          </p>
          <PointList points={ACCESS_POINTS} />
          <div className="mt-8">
            <Link to="/docs" hash="organisations" className={TEXT_LINK}>
              Read about access rights
              <ArrowRight className="h-3.5 w-3.5" aria-hidden />
            </Link>
          </div>
        </div>
        <div className="lg:order-1 lg:col-span-7">
          <AccessTable />
        </div>
      </div>
    </section>
  );
}

/* ---------- Work and vacations ---------- */

const WORK_POINTS = [
  {
    t: "Your own kinds of absence",
    d: "Annual, unpaid and sick leave are built in, with each country's statutory leave. Add your own, with a colour and whether it uses vacation days.",
  },
  {
    t: "Each person's working week",
    d: "Working days, hours and vacation days a month for the organisation, and for anyone whose week is different.",
  },
  {
    t: "A history of every change",
    d: "Who changed what and when, and what it was before. It can't be edited or deleted.",
  },
];

function WorkSection(org: Org) {
  return (
    <section id="work-and-vacations" className={ANCHORED} aria-labelledby="work-heading">
      <div className={`${SECTION} grid gap-12 lg:grid-cols-12 lg:items-center`}>
        <div className="lg:col-span-5">
          <p className={LABEL}>Work and vacations</p>
          <h2 id="work-heading" className={`mt-4 ${H2}`}>
            Holidays, absences and vacation days in one calendar
          </h2>
          <p className={`mt-5 leading-relaxed ${MUTED}`}>
            See the month at a glance: national holidays, your organisation's days off and who is
            away. People record their own absences, supervisors those of the people below them, and
            everyone sees how many vacation days they have left.
          </p>
          <PointList points={WORK_POINTS} />
          <div className="mt-8">
            <AppLink
              to="/work-and-vacations"
              member="Open the calendar"
              visitor="Try the calendar"
              {...org}
            />
          </div>
        </div>
        <div className="lg:col-span-7">
          <CalendarPreview />
        </div>
      </div>
    </section>
  );
}

/* ---------- Skills and careers ---------- */

const SKILL_FEATURES = [
  {
    t: "Map who knows what",
    d: "Everyone adds their own skills, and a supervisor or an Admin sets each level, from Novice to Master or in your own words. Every skill is in one place, colour-coded by level.",
  },
  {
    t: "Pair people up to learn",
    d: "Drag one name onto another to pair people to teach and learn a skill: the one who knows it best and the one who wants to grow, side by side.",
  },
  {
    t: "See skills grow",
    d: "Follow how levels rise over time, by skill, person or team, and see who is actively learning and who hasn't started yet.",
  },
  {
    t: "Careers that follow skills",
    d: "A career map of job families and steps, each asking for skills at a level. Pick a person to see which steps they're ready for.",
  },
];

function SkillsSection(org: Org) {
  return (
    <section id="skills" className={ANCHORED} aria-labelledby="skills-heading">
      <div className={`${SECTION} grid gap-12 lg:grid-cols-12`}>
        <div className="lg:col-span-5">
          <p className={LABEL}>Skills and multilearning</p>
          <h2 id="skills-heading" className={`mt-4 ${H2}`}>
            Know who knows what, and who could learn it from whom
          </h2>
          <p className={`mt-5 leading-relaxed ${MUTED}`}>
            Know-how is scattered across every organisation. Talentloom makes it visible: who has
            which skill, how well, and who could learn it from whom. People and teams with many
            skills are what make an organisation truly agile.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
            <Link
              {...orgLink(org.hasOrganisation, "/skills")}
              className={`${BTN_PRIMARY} ${org.loading ? "invisible" : ""}`}
            >
              {org.hasOrganisation ? "Open Skills" : "Start mapping skills"}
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

/* ---------- Surveys ---------- */

function PulseSection() {
  return (
    <section id="surveys" className={`${ANCHORED} ${TINT}`} aria-labelledby="pulse-heading">
      <div className={`${SECTION} grid gap-12 lg:grid-cols-12 lg:items-center`}>
        <div className="lg:order-2 lg:col-span-6 lg:col-start-7">
          <p className={LABEL}>Surveys with Talentloom Pulse</p>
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

/* ---------- FAQ ---------- */

const FAQ = [
  {
    q: "Is Talentloom free?",
    a: "Yes. Talentloom is a free HR suite: sign in, create an organisation and invite your people. There's nothing to pay.",
  },
  {
    q: "What does Talentloom cover?",
    a: "Skills and multilearning, surveys, hiring with aptitude tests, org charts and pay, people and access rights, and work and vacations. Each part works on its own, and they share one list of people and one org chart.",
  },
  {
    q: "Does Talentloom run payroll?",
    a: "No. Talentloom keeps each person's salary history and works out bonus payouts, which you can download as a CSV file for your payroll.",
  },
  {
    q: "Can I try it before inviting my people?",
    a: "Yes. Every part works with just you in the organisation. If you start from hiring, you can also begin with sample candidates and positions; an Admin can clear them later without touching your own data.",
  },
  {
    q: "Who can see salaries?",
    a: "You see your own. Your supervisors, all the way up the org chart, and the organisation's Admins see it too. Colleagues don't.",
  },
  {
    q: "Who can see my skills?",
    a: "Everyone in your organisation sees your skills and their levels. You add and remove your own skills; your supervisor or an Admin sets the levels.",
  },
  {
    q: "Is my data shared with other organisations?",
    a: "No. Each organisation sees only its own people, and the database keeps every organisation's data apart. Admins can connect organisations to share one skill list, and even then each sees only its own people.",
  },
  {
    q: "Do people need an account to answer a survey, apply or take a test?",
    a: "No. Anyone can answer a survey link, apply for a position or take the tests sent to them by personal link without an account, and the practice tests are open to everyone. Candidates who sign in can follow the stage of each application.",
  },
  {
    q: "Are webcam pictures saved during aptitude tests?",
    a: "No. The webcam and microphone checks run in the candidate's browser, and no picture or sound is saved or sent. Only what the checks found is kept with the results.",
  },
  {
    q: "Are the aptitude tests official?",
    a: "No. They are Talentloom's own tests, in the formats employers and admission tests use. They aren't affiliated with any test maker and don't give an official IQ score.",
  },
  {
    q: "What sign-in methods are supported?",
    a: "Three: Continue with Google, your email address and a password, or just your email address with a code we send to it each time. A new account confirms its email with a code. A password is optional, and you can add one later with Forgot password?.",
  },
  {
    q: "Do you integrate with LinkedIn or job boards?",
    a: "Not yet. Candidates can be imported from a CSV file today.",
  },
];

function FaqSection() {
  return (
    <section className="border-t border-border" aria-labelledby="faq-heading">
      <div className={`${SECTION} grid gap-8 lg:grid-cols-12`}>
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

/* ---------- Start ---------- */

function StartSection(org: Org) {
  return (
    <section className="border-t border-[#e86fa6]/40 bg-primary/20" aria-labelledby="start-heading">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-7">
          <h2 id="start-heading" className={H2}>
            Bring all of HR into one place
          </h2>
          <p className={`mt-4 max-w-2xl text-lg leading-relaxed ${MUTED}`}>
            Talentloom is free. Create an account with Google or your email, name your organisation
            and invite your people.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-4 lg:col-span-5 lg:justify-end">
          <StartButton {...org} />
          <Link to="/docs" className={TEXT_LINK}>
            Read the user guide
          </Link>
        </div>
      </div>
    </section>
  );
}
