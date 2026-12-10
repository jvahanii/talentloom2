import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Check } from "lucide-react";
import { MarketingShell } from "@/components/MarketingShell";
import {
  AccessTable,
  HiringBoardPreview,
  OrgChartPreview,
  PulsePreview,
  SkillsWindow,
} from "@/components/landing/ProductPreviews";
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
/** The inside of a section: the page's width and padding. */
const SECTION = "mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24";

type SignedInRoute =
  | "/skills"
  | "/pipeline"
  | "/org-chart"
  | "/teams"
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
    text: "Units, their heads and members, and who supervises whom. Plan the next organisation on a chart of its own.",
  },
  {
    title: "Work and vacations",
    to: "/work-and-vacations",
    text: "National holidays, your organisation's days off and everyone's absences in one calendar, plus vacation days earned, used and left.",
  },
  {
    title: "Career paths",
    to: "/career-paths",
    text: "A career map of job families and steps. Pick a person to see which steps their skills make them ready for.",
  },
  {
    title: "Salaries",
    to: "/compensation",
    text: "Each person's salary history, every raise in per cent and in money, and what pay costs a year.",
  },
  {
    title: "Bonus schemes",
    to: "/bonus-schemes",
    text: "Targets, thresholds and caps, weighted measures and their results, and each person's payout.",
  },
  {
    title: "Teams",
    to: "/teams",
    text: "Teams and teams of teams, the skills in each team, and where each stands on the Org Topologies map.",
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
            them. It also runs your surveys and hiring, and keeps the org chart, working time,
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
          <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm text-foreground/70">
            <li className="flex items-center gap-1.5">
              <Check className="h-4 w-4 text-[#e86fa6]" strokeWidth={3} aria-hidden />
              Free to use
            </li>
            <li className="flex items-center gap-1.5">
              <Check className="h-4 w-4 text-[#e86fa6]" strokeWidth={3} aria-hidden />
              No password: an email code or Google
            </li>
          </ul>
        </div>
        <div className="xl:col-span-7">
          <SkillsWindow />
        </div>
      </section>

      {/* The four main tools */}
      <section className="border-t border-border" aria-labelledby="tools-heading">
        <div className={SECTION}>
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
              text="Post positions, move every candidate from application to offer on one board, and decide together with your team."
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
      <OrgChartSection hasOrganisation={hasOrganisation} loading={orgsLoading} />
      <AccessSection />
      <FaqSection />
      <StartSection hasOrganisation={hasOrganisation} loading={orgsLoading} />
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

/* ---------- Skills ---------- */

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
      <div className={`${SECTION} grid gap-12 lg:grid-cols-12`}>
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

function PulseSection() {
  return (
    <section
      className="border-t border-border bg-foreground/[0.025]"
      aria-labelledby="pulse-heading"
    >
      <div className={`${SECTION} grid gap-12 lg:grid-cols-12 lg:items-center`}>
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
    d: "Drag candidates from Applied to Screen, Interview and Offer, and share each position with the people who decide with you.",
  },
  {
    t: "Candidates keep track too",
    d: "Job seekers find positions from many organisations, apply in minutes without an account, and follow every application once they sign in.",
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
        <div className="lg:col-span-7">
          <HiringBoardPreview />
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
    t: "Adjust pay by a percentage",
    d: "For one unit or the whole company, previewed on the chart before you apply it.",
  },
  {
    t: "Supervisors follow the chart",
    d: "A unit's head supervises its members, so when the active chart changes, so does who sees what.",
  },
];

function OrgChartSection({
  hasOrganisation,
  loading,
}: {
  hasOrganisation: boolean;
  loading: boolean;
}) {
  return (
    <section className="border-t border-border bg-foreground/[0.025]" aria-labelledby="org-heading">
      <div className={`${SECTION} grid gap-12 lg:grid-cols-12 lg:items-center`}>
        <div className="lg:order-2 lg:col-span-5 lg:col-start-8">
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
            <Link
              {...orgLink(hasOrganisation, "/org-chart")}
              className={`${TEXT_LINK} ${loading ? "invisible" : ""}`}
            >
              {hasOrganisation ? "Open the org chart" : "Create organisation"}
              <ArrowRight className="h-3.5 w-3.5" aria-hidden />
            </Link>
          </div>
        </div>
        <div className="lg:order-1 lg:col-span-7">
          <OrgChartPreview />
        </div>
      </div>
    </section>
  );
}

/* ---------- Access rights ---------- */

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
    <section className="border-t border-border" aria-labelledby="access-heading">
      <div className={`${SECTION} grid gap-12 lg:grid-cols-12 lg:items-center`}>
        <div className="lg:col-span-5">
          <p className={LABEL}>Access rights</p>
          <h2 id="access-heading" className={`mt-4 ${H2}`}>
            Access that follows your org chart
          </h2>
          <p className={`mt-5 leading-relaxed ${MUTED}`}>
            Who supervises whom comes straight from the active org chart, so there's no separate
            list of permissions to keep up to date. Each organisation sees only its own people.
          </p>
          <PointList points={ACCESS_POINTS} />
        </div>
        <div className="lg:col-span-7">
          <AccessTable />
        </div>
      </div>
    </section>
  );
}

/* ---------- FAQ ---------- */

const FAQ = [
  {
    q: "Is Talentloom free?",
    a: "Yes. Talentloom is free PeopleOps software: sign in, create an organisation and invite your people. There's nothing to pay.",
  },
  {
    q: "Can I try it before inviting my people?",
    a: "Yes. When you create an organisation you can start with sample candidates and positions. An Admin can clear them later without touching your own data.",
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
    q: "Do people need an account to answer a survey or apply?",
    a: "No. Anyone can answer a survey link or apply for a position without an account. Candidates who sign in can follow the stage of each application.",
  },
  {
    q: "What sign-in methods are supported?",
    a: "Your email address, with a code we send you to confirm it's you (there is no password), or Continue with Google.",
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

function StartSection({
  hasOrganisation,
  loading,
}: {
  hasOrganisation: boolean;
  loading: boolean;
}) {
  return (
    <section className="border-t border-[#e86fa6]/40 bg-primary/20" aria-labelledby="start-heading">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-7">
          <h2 id="start-heading" className={H2}>
            Start with what your people know
          </h2>
          <p className={`mt-4 max-w-2xl text-lg leading-relaxed ${MUTED}`}>
            Talentloom is free. Sign in with an email code or Google, name your organisation and
            invite your people.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-4 lg:col-span-5 lg:justify-end">
          <Link
            {...orgLink(hasOrganisation, "/skills")}
            className={`${BTN_PRIMARY} ${loading ? "invisible" : ""}`}
          >
            {hasOrganisation ? "Go to Skills" : "Create organisation"}
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
          <Link to="/docs" className={TEXT_LINK}>
            Read the user guide
          </Link>
        </div>
      </div>
    </section>
  );
}
