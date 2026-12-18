import type { ReactNode } from "react";
import {
  Activity,
  ArrowDown,
  ArrowUpDown,
  BarChart3,
  Brain,
  Briefcase,
  Building2,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Minus,
  Search,
  Settings,
  Sparkles,
  Star,
  TrendingUp,
  Users,
  UsersRound,
  Wallet,
  Workflow,
} from "lucide-react";
import { skillLevelColor, type SkillLevel } from "@/lib/skills";

/* Small, static copies of real screens for the landing page, so visitors see
   the product rather than decoration. Every name and figure is made up. */

const FRAME =
  "overflow-hidden rounded-[14px] border border-foreground/15 bg-[#f7f5ee] shadow-[0_24px_48px_-24px_rgba(0,0,0,0.25)]";

/** An app window's title bar: three dots, the page, and whatever sits on the right. */
function WindowBar({ children, right }: { children: ReactNode; right?: ReactNode }) {
  return (
    <div className="flex items-center gap-3 border-b border-foreground/10 bg-card px-4 py-2.5">
      <span className="flex shrink-0 gap-1.5" aria-hidden>
        <span className="h-2.5 w-2.5 rounded-full bg-foreground/15" />
        <span className="h-2.5 w-2.5 rounded-full bg-foreground/15" />
        <span className="h-2.5 w-2.5 rounded-full bg-foreground/15" />
      </span>
      <div className="flex min-w-0 items-center gap-3 text-sm">{children}</div>
      {right && (
        <div className="ml-auto flex shrink-0 items-center gap-2 text-xs text-foreground/60">
          {right}
        </div>
      )}
    </div>
  );
}

/** A learning group's number next to a name, as on the Skills page. */
function PairBadge({ n }: { n: number }) {
  return <span className="rounded bg-foreground/10 px-1 text-[10px] font-semibold">{n}</span>;
}

/* ---------- Skills ---------- */

/** Skill cards as they look on the Skills page: who has the skill, at what level, and who learns together. */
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
  {
    skill: "Negotiation",
    people: [
      { name: "Elina", level: 4, pair: 1 },
      { name: "Aino", level: 3 },
      { name: "Leo", level: 2, pair: 1 },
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
              {p.pair && <PairBadge n={p.pair} />}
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
            <PairBadge n={n} />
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

/** A page's tabs, the first one chosen: two on phones, four on small screens, then all. */
function Tabs({ active, rest }: { active: string; rest: string[] }) {
  return (
    <p className="flex min-w-0 gap-4 overflow-hidden text-xs whitespace-nowrap" aria-hidden>
      <span className="font-semibold underline decoration-[#e86fa6] decoration-2 underline-offset-[6px]">
        {active}
      </span>
      {rest.map((t, i) => (
        <span
          key={t}
          className={`text-foreground/55 ${i === 0 ? "" : i < 3 ? "hidden sm:inline" : "hidden md:inline"}`}
        >
          {t}
        </span>
      ))}
    </p>
  );
}

/** The app's side menu, in its own order: every part of the suite. */
const SUITE_NAV = [
  { label: "Candidates", icon: Users },
  { label: "Positions", icon: Briefcase },
  { label: "Aptitude tests", icon: Brain },
  { label: "Analytics", icon: BarChart3 },
  { label: "People", icon: UsersRound },
  { label: "Org chart & teams", icon: Workflow },
  { label: "Work and vacations", icon: CalendarDays },
  { label: "Skills", icon: Sparkles, active: true },
  { label: "Career paths", icon: TrendingUp },
  { label: "Compensation", icon: Wallet },
  { label: "Surveys", icon: Activity },
  { label: "Settings", icon: Settings },
];

/** The app with its side menu, open on the Skills page. */
export function SuiteWindow() {
  return (
    <figure className={FRAME}>
      <WindowBar right={<span>6 people · 4 skills</span>}>
        <span className="font-semibold">Talentloom</span>
      </WindowBar>
      <div className="lg:grid lg:grid-cols-[12.5rem_1fr]">
        <ul className="hidden space-y-0.5 border-r border-foreground/10 bg-card/70 p-3 lg:block">
          {SUITE_NAV.map((item) => (
            <li
              key={item.label}
              className={`flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-[13px] ${item.active ? "bg-primary/35 font-semibold text-foreground" : "text-foreground/65"}`}
            >
              <item.icon className="h-4 w-4 shrink-0" aria-hidden />
              {item.label}
            </li>
          ))}
        </ul>
        <div className="flex min-w-0 flex-col">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 px-3 pt-3 sm:px-4 sm:pt-4">
            <p className="text-base font-semibold">Skills</p>
            <Tabs active="Skills (4)" rest={["Development", "Org topology map"]} />
          </div>
          <div className="flex flex-wrap items-center gap-2 px-3 pt-3 sm:px-4" aria-hidden>
            <span className="flex min-w-0 flex-1 items-center gap-2 rounded-[8px] border border-border bg-card px-2.5 py-1.5 text-xs text-foreground/50 sm:max-w-64">
              <Search className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">Find a skill or a person</span>
            </span>
            <span className="flex items-center gap-1.5 rounded-[8px] border border-border bg-card px-2.5 py-1.5 text-xs">
              <Star className="h-3.5 w-3.5" />
              Strategic only
            </span>
          </div>
          <div className="grid flex-1 gap-3 p-3 sm:grid-cols-3 sm:p-4 lg:grid-cols-4">
            {SAMPLE.map((c, i) => (
              <div
                key={c.skill}
                className={i === 2 ? "hidden sm:block" : i === 3 ? "hidden lg:block" : ""}
              >
                <SampleSkillCard {...c} />
              </div>
            ))}
          </div>
        </div>
      </div>
      <figcaption className="flex items-start gap-2 border-t border-foreground/10 bg-card px-4 py-2.5 text-xs leading-relaxed text-foreground/70">
        <span className="sr-only">
          Talentloom with its side menu of candidates, positions, aptitude tests, analytics, people,
          org chart, work and vacations, skills, career paths, compensation and surveys, open on
          example skill cards.{" "}
        </span>
        <span className="mt-px" aria-hidden>
          <PairBadge n={1} />
        </span>
        <span>
          The same number means learning together. Drag a name onto another to pair people up.
        </span>
      </figcaption>
    </figure>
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
export function PulsePreview() {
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

/* ---------- Hiring ---------- */

const BOARD: {
  stage: string;
  dropping?: boolean;
  people: { name: string; source: string; rating?: number; dragged?: boolean }[];
}[] = [
  {
    stage: "Applied",
    people: [
      { name: "Noora Lahti", source: "Website" },
      { name: "Elias Koski", source: "Job board", rating: 3 },
      { name: "Iida Salo", source: "LinkedIn" },
    ],
  },
  {
    stage: "Screen",
    people: [
      { name: "Oskar Niemi", source: "Referral", rating: 4 },
      { name: "Venla Aho", source: "LinkedIn", rating: 3 },
    ],
  },
  {
    stage: "Interview",
    people: [
      { name: "Kasper Laine", source: "Referral", rating: 5, dragged: true },
      { name: "Helmi Ranta", source: "Website", rating: 4 },
    ],
  },
  {
    stage: "Offer",
    dropping: true,
    people: [{ name: "Aada Koivu", source: "Agency", rating: 5 }],
  },
];

/** The candidate flow board, with one candidate on their way from Interview to Offer. */
export function HiringBoardPreview() {
  return (
    <figure className={FRAME}>
      <WindowBar
        right={
          <span className="truncate rounded-full border border-border bg-background px-2 py-0.5 text-foreground/75">
            Position: UX Designer
          </span>
        }
      >
        <span className="font-semibold">Talentloom</span>
      </WindowBar>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 px-3 pt-3 sm:px-4 sm:pt-4">
        <p className="text-base font-semibold">Candidates</p>
        <Tabs active="Candidate flow" rest={["Candidates", "Import", "Export"]} />
      </div>
      <div className="grid grid-cols-2 gap-2 p-3 sm:grid-cols-4 sm:p-4" aria-hidden>
        {BOARD.map((col) => (
          <div
            key={col.stage}
            className={`rounded-[10px] border p-2 ${col.dropping ? "border-[#e86fa6] bg-primary/20" : "border-border bg-card/60"}`}
          >
            <div className="flex items-center justify-between px-1 pb-2">
              <span className="text-xs font-semibold">{col.stage}</span>
              <span className="rounded-full bg-foreground/10 px-1.5 text-[10px] font-semibold tabular-nums">
                {col.people.length}
              </span>
            </div>
            <ul className="space-y-1.5">
              {col.people.map((p) => (
                <li
                  key={p.name}
                  className={`rounded-[8px] border bg-card px-2.5 py-2 ${p.dragged ? "relative z-10 -rotate-2 border-[#e86fa6] shadow-[0_10px_24px_-10px_rgba(0,0,0,0.35)] sm:translate-x-3" : "border-border"}`}
                >
                  <p className="truncate text-[13px] font-medium">{p.name}</p>
                  <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-foreground/60">
                    <span className="truncate">{p.source}</span>
                    {p.rating ? (
                      <span className="inline-flex items-center gap-0.5 text-amber-700">
                        <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
                        {p.rating}
                      </span>
                    ) : null}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <figcaption className="sr-only">
        Example candidate flow, the first tab of the Candidates page, for a UX Designer position:
        candidates in the Applied, Screen, Interview and Offer stages, each with their source and
        rating. One candidate is being dragged from Interview to Offer.
      </figcaption>
    </figure>
  );
}

/* ---------- Aptitude tests ---------- */

/** The app's colours for a test's integrity verdict (VERDICT_CLASS on a test package's page). */
const VERDICTS = {
  high: { label: "High integrity", chip: "border-emerald-300 bg-emerald-100 text-emerald-800" },
  medium: { label: "Review recommended", chip: "border-amber-300 bg-amber-100 text-amber-800" },
  low: { label: "Flagged — verify live", chip: "border-rose-300 bg-rose-100 text-rose-800" },
} as const;
type Verdict = keyof typeof VERDICTS;

/** The package's tests, headed by their first word as in the app; the last two hide on phones. */
const PACKAGE_TESTS = ["Matrix", "Number", "Reading", "Personality"];
const DONE = { label: "Done", tone: "text-emerald-700" };

/**
 * People of a package as its page lists them, best first. Overall is the mean of the
 * scored tests taken (the personality questionnaire has no score): 87, 90 and 81 make 86.
 */
const TAKERS: {
  name: string;
  overall: number;
  done: number;
  results: ({ label: string; verdict?: Verdict } | null)[];
  status: { label: string; tone: string };
  worst?: Verdict;
}[] = [
  {
    name: "Aada Koivu",
    overall: 86,
    done: 4,
    results: [
      { label: "87 %", verdict: "high" },
      { label: "90 %", verdict: "high" },
      { label: "81 %", verdict: "high" },
      { label: "done", verdict: "high" },
    ],
    status: DONE,
  },
  {
    name: "Kasper Laine",
    overall: 84,
    done: 4,
    results: [
      { label: "78 %", verdict: "high" },
      { label: "85 %", verdict: "high" },
      { label: "88 %", verdict: "high" },
      { label: "done", verdict: "high" },
    ],
    status: DONE,
  },
  {
    name: "Helmi Ranta",
    overall: 72,
    done: 4,
    results: [
      { label: "72 %", verdict: "high" },
      { label: "75 %", verdict: "medium" },
      { label: "69 %", verdict: "high" },
      { label: "48/60", verdict: "high" },
    ],
    status: DONE,
    worst: "medium",
  },
  {
    name: "Oskar Niemi",
    overall: 64,
    done: 1,
    results: [{ label: "64 %", verdict: "high" }, { label: "in progress" }, null, null],
    status: { label: "In progress · 1/4 done", tone: "text-amber-700" },
  },
];

/** A cell that hides on narrow screens: the last two tests on phones, the status where it's tight. */
const HIDE = ["", "", "hidden sm:table-cell", "hidden sm:table-cell"];
const STATUS_CELL = "hidden md:table-cell lg:hidden xl:table-cell";

/** A test package's people: each test's result coloured by its integrity verdict, and Overall. */
export function TestPackagePreview() {
  return (
    <figure className={FRAME}>
      <WindowBar>
        <span className="font-semibold">Talentloom</span>
      </WindowBar>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 px-3 pt-3 sm:px-4 sm:pt-4">
        <p className="text-base font-semibold">Aptitude tests</p>
        <Tabs active="Test packages" rest={["Practice tests"]} />
      </div>
      <div className="px-3 pt-3 sm:px-4">
        <p className="font-semibold">UX Designer tests</p>
        <p className="text-xs text-foreground/60">For UX Designer · Deadline Wed 23 Dec, 23:59</p>
      </div>
      <div className="p-3 sm:p-4" aria-hidden>
        <div className="overflow-hidden rounded-[10px] border border-border bg-card px-3 pb-1 sm:px-4">
          <p className="pt-3 text-sm font-semibold">People (4)</p>
          <table className="mt-2 w-full text-left text-[13px]">
            <thead>
              <tr className="border-b border-border text-[11px] text-foreground/60">
                <th className="py-1.5 pr-2 font-medium">
                  <span className="inline-flex items-center gap-1">
                    Name <ArrowUpDown className="h-3 w-3 opacity-40" />
                  </span>
                </th>
                <th className="py-1.5 pr-2 font-medium text-foreground">
                  <span className="inline-flex items-center gap-1">
                    Overall <ArrowDown className="h-3 w-3" />
                  </span>
                </th>
                {PACKAGE_TESTS.map((t, i) => (
                  <th key={t} className={`py-1.5 pr-1.5 font-medium ${HIDE[i]}`}>
                    <span className="inline-flex items-center gap-1">
                      {t} <ArrowUpDown className="h-3 w-3 opacity-40" />
                    </span>
                  </th>
                ))}
                <th className={`py-1.5 font-medium ${STATUS_CELL}`}>Status</th>
              </tr>
            </thead>
            <tbody>
              {TAKERS.map((p, row) => (
                <tr key={p.name} className="border-b border-border/60 align-top last:border-b-0">
                  <td className="py-2 pr-2 font-medium">
                    <span className="flex items-start gap-0.5">
                      <ChevronRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-foreground/50" />
                      {p.name}
                    </span>
                  </td>
                  <td className="py-2 pr-2 whitespace-nowrap">
                    <span className="font-semibold tabular-nums">{p.overall} %</span>
                    <span className="ml-1 text-[11px] text-foreground/60">
                      #{row + 1}/{TAKERS.length}
                    </span>
                    <span className="block text-[11px] text-foreground/60">
                      {p.done}/{PACKAGE_TESTS.length} tests
                    </span>
                    {p.worst && (
                      <span
                        className={`mt-1 inline-block rounded-full border px-1.5 text-[10px] ${VERDICTS[p.worst].chip}`}
                      >
                        Integrity {p.worst}
                      </span>
                    )}
                  </td>
                  {p.results.map((r, i) => (
                    <td key={i} className={`py-2 pr-1.5 whitespace-nowrap ${HIDE[i]}`}>
                      {r ? (
                        <span
                          className={`rounded-full border px-1.5 py-px text-[11px] tabular-nums ${r.verdict ? VERDICTS[r.verdict].chip : "border-border bg-foreground/[0.05] text-foreground/80"}`}
                        >
                          {r.label}
                        </span>
                      ) : (
                        <span className="text-foreground/40">—</span>
                      )}
                    </td>
                  ))}
                  <td className={`py-2 text-[12px] ${p.status.tone} ${STATUS_CELL}`}>
                    {p.status.label}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <figcaption className="flex flex-wrap gap-x-4 gap-y-1.5 border-t border-foreground/10 bg-card px-4 py-2.5 text-xs text-foreground/70">
        <span className="sr-only">
          An example test package for a UX Designer position: four candidates with their results in
          matrix reasoning, number series, reading comprehension and the personality questionnaire,
          their overall score and place, and each test coloured by its integrity verdict. One test
          is marked for review, and one candidate is still taking the tests.{" "}
        </span>
        {Object.values(VERDICTS).map((v) => (
          <span key={v.label} className="flex items-center gap-1.5" aria-hidden>
            <span className={`h-2.5 w-2.5 rounded-sm border ${v.chip}`} />
            {v.label}
          </span>
        ))}
      </figcaption>
    </figure>
  );
}

/* ---------- Org chart ---------- */

type SampleUnit = { name: string; head: string; people: string[]; cost: string; planned?: string };

// Monthly costs add up: 13,200 for the top unit's own people plus its three units.
const TOP_UNIT: SampleUnit = { name: "Company", head: "Aino", people: [], cost: "€148,600" };
const UNITS: SampleUnit[] = [
  {
    name: "Product",
    head: "Mikko",
    people: ["Sara", "Leo", "Elina", "Juho"],
    cost: "€61,200",
    planned: "+€3,100",
  },
  { name: "Sales", head: "Helmi", people: ["Oskar", "Venla", "Iida"], cost: "€42,800" },
  {
    name: "Finance",
    head: "Kasper",
    people: ["Noora", "Elias"],
    cost: "€31,400",
    planned: "+€1,200",
  },
];

function SampleUnitBox({ unit, total = false }: { unit: SampleUnit; total?: boolean }) {
  return (
    <div className="w-full rounded-xl border-2 border-primary/60 bg-primary/10 text-center">
      <div className="px-2 pt-2 pb-2.5">
        <span className="flex items-center justify-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-foreground/60">
          <Building2 className="h-3 w-3 text-[#e86fa6]" /> Unit
        </span>
        <p className="mt-0.5 truncate text-sm font-bold">{unit.name}</p>
        <p className="truncate text-[11px] text-foreground/65">Head: {unit.head}</p>
        {unit.people.length > 0 && (
          <ul className="mt-2 hidden flex-wrap justify-center gap-1 sm:flex">
            {unit.people.map((n) => (
              <li
                key={n}
                className="rounded-full border border-border bg-card px-1.5 py-px text-[11px]"
              >
                {n}
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="rounded-b-[10px] border-t border-primary/30 bg-background/85 px-2 py-1.5 text-[11px] tabular-nums">
        {total && (
          <span className="block text-[10px] font-semibold uppercase tracking-wide text-foreground/60">
            Unit + sub-units
          </span>
        )}
        <span className="font-semibold">{unit.cost}/mo</span>
        {unit.planned && (
          <span className="mt-0.5 block font-medium text-amber-800">{unit.planned} planned</span>
        )}
      </div>
    </div>
  );
}

const LINE = "bg-foreground/25";

/** A planned org chart with salary costs shown, compared with today's costs. */
export function OrgChartPreview() {
  return (
    <figure className={FRAME}>
      <WindowBar>
        <span className="font-semibold">Talentloom</span>
      </WindowBar>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 px-3 pt-3 sm:px-4 sm:pt-4">
        <p className="text-base font-semibold">Org chart &amp; teams</p>
        <Tabs active="Units (4)" rest={["Supervisors", "Teams"]} />
      </div>
      <div className="flex items-center gap-3 px-3 pt-3 text-xs sm:px-4" aria-hidden>
        <span className="flex min-w-0 items-center gap-1.5 rounded-[8px] border border-border bg-card px-2.5 py-1">
          <span className="truncate">2027 plan</span>
          <span className="rounded-full bg-amber-200/80 px-1.5 text-[10px] font-semibold uppercase tracking-wide text-amber-900">
            planned
          </span>
        </span>
        <span className="ml-auto flex shrink-0 items-center gap-2 text-foreground/70">
          Show salaries
          <span className="flex h-4 w-7 items-center justify-end rounded-full bg-[#e86fa6] p-0.5">
            <span className="h-3 w-3 rounded-full bg-card" />
          </span>
        </span>
      </div>
      <div className="px-3 pt-5 pb-5 sm:px-5" aria-hidden>
        <div className="flex flex-col items-center">
          <div className="w-44 sm:w-52">
            <SampleUnitBox unit={TOP_UNIT} total />
          </div>
          <span className={`h-4 w-px ${LINE}`} />
        </div>
        <div className="relative grid grid-cols-3 gap-2 sm:gap-3">
          {/* Joins the centres of the first and last columns. */}
          <span
            className={`absolute top-0 h-px ${LINE} left-[calc((100%-1rem)/6)] right-[calc((100%-1rem)/6)] sm:left-[calc((100%-1.5rem)/6)] sm:right-[calc((100%-1.5rem)/6)]`}
          />
          {UNITS.map((u) => (
            <div key={u.name} className="flex flex-col items-center">
              <span className={`h-4 w-px ${LINE}`} />
              <SampleUnitBox unit={u} />
            </div>
          ))}
        </div>
      </div>
      <div className="flex flex-wrap items-baseline gap-x-5 gap-y-1 border-t border-foreground/10 bg-card px-4 py-3 text-xs tabular-nums">
        <span>
          <span className="text-foreground/60">This plan</span>{" "}
          <span className="font-semibold">€148,600/mo</span>
        </span>
        <span>
          <span className="text-foreground/60">Today</span>{" "}
          <span className="font-semibold">€144,300/mo</span>
        </span>
        <span className="font-semibold text-amber-800">+€4,300 (+3.0%)</span>
      </div>
      <figcaption className="sr-only">
        Example planned org chart on the Units tab of Org chart &amp; teams, with salaries shown: a
        company unit with Product, Sales and Finance under it, each with its head, members and
        monthly salary cost. Planned raises in Product and Finance make the plan cost €4,300 a month
        more than today.
      </figcaption>
    </figure>
  );
}

/* ---------- Work and vacations ---------- */

/** The app's colours for kinds of absence (TONE_CLASSES in lib/workVacations). */
const KIND_TONES = {
  annual: { label: "Annual leave", chip: "border-emerald-300 bg-emerald-100 text-emerald-900" },
  sick: { label: "Sick leave", chip: "border-rose-300 bg-rose-100 text-rose-900" },
  flex: {
    label: "Flex day, a kind of your own",
    chip: "border-teal-300 bg-teal-100 text-teal-900",
  },
} as const;

/** Finland's days off around December 2026, named as the date-holidays library names them. */
const HOLIDAYS: Record<string, string> = {
  "2026-12-06": "Independence Day",
  "2026-12-24": "Christmas Eve",
  "2026-12-25": "Christmas Day",
  "2026-12-26": "Boxing Day",
  "2026-12-31": "New Year's Eve",
  "2027-01-01": "New Year's Day",
};

/** Absences as the app keeps them: a person, a kind and a range of days. */
const ABSENCES: { name: string; kind: keyof typeof KIND_TONES; start: string; end: string }[] = [
  { name: "Leo", kind: "sick", start: "2026-12-09", end: "2026-12-10" },
  { name: "Sara", kind: "flex", start: "2026-12-11", end: "2026-12-11" },
  { name: "Elina", kind: "annual", start: "2026-12-14", end: "2026-12-18" },
  { name: "Aino", kind: "annual", start: "2026-12-16", end: "2026-12-18" },
  { name: "Mikko", kind: "annual", start: "2026-12-21", end: "2027-01-03" },
  { name: "Juho", kind: "annual", start: "2026-12-22", end: "2026-12-23" },
  { name: "Sara", kind: "annual", start: "2026-12-23", end: "2026-12-23" },
];

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const TODAY = "2026-12-10";
/** The weeks that show December 2026, from Monday 30 November to Sunday 3 January. */
const DAYS = Array.from({ length: 35 }, (_, i) =>
  new Date(Date.UTC(2026, 10, 30 + i)).toISOString().slice(0, 10),
);
/** How many names a day shows before "+N more", as in the app. */
const SHOWN = 2;

/** The Work and vacations calendar: national holidays and everyone's absences in a month. */
export function CalendarPreview() {
  return (
    <figure className={FRAME}>
      <WindowBar>
        <span className="font-semibold">Talentloom</span>
      </WindowBar>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 px-3 pt-3 sm:px-4 sm:pt-4">
        <p className="text-base font-semibold">Work and vacations</p>
        <Tabs
          active="Calendar"
          rest={[
            "Vacation days",
            "Holidays and days off",
            "Kinds of absence",
            "Working time",
            "History",
          ]}
        />
      </div>
      <div className="flex flex-wrap items-center gap-2 px-3 pt-3 sm:px-4" aria-hidden>
        <span className="flex gap-1">
          <span className="grid h-7 w-7 place-items-center rounded-[8px] border border-border bg-card">
            <ChevronLeft className="h-3.5 w-3.5" />
          </span>
          <span className="grid h-7 w-7 place-items-center rounded-[8px] border border-border bg-card">
            <ChevronRight className="h-3.5 w-3.5" />
          </span>
        </span>
        <span className="px-1 text-sm font-semibold">December 2026</span>
        <span className="rounded-[8px] border border-border bg-card px-2.5 py-1 text-xs">
          Today
        </span>
        <span className="ml-auto hidden items-center gap-2 rounded-[8px] border border-border bg-card px-2.5 py-1.5 text-xs text-foreground/50 sm:flex">
          <Search className="h-3.5 w-3.5 shrink-0" />
          Find a person or kind of absence
        </span>
      </div>
      <div className="p-3 sm:p-4" aria-hidden>
        <div className="grid grid-cols-7 overflow-hidden rounded-[10px] border-t border-l border-foreground/10 bg-card">
          {WEEKDAYS.map((d) => (
            <span
              key={d}
              className="border-r border-b border-foreground/10 bg-foreground/[0.04] px-1 py-0.5 text-[11px] font-semibold sm:px-1.5"
            >
              {d}
            </span>
          ))}
          {DAYS.map((iso, i) => {
            const holiday = HOLIDAYS[iso];
            const off = holiday || i % 7 >= 5;
            const away = ABSENCES.filter((a) => a.start <= iso && a.end >= iso);
            return (
              <div
                key={iso}
                className={`flex h-[4.25rem] flex-col overflow-hidden border-r border-b border-foreground/10 px-1 py-0.5 ${off ? "bg-foreground/[0.04]" : ""} ${iso.startsWith("2026-12") ? "" : "opacity-45"}`}
              >
                <span className="flex min-w-0 items-center gap-1">
                  <span
                    className={`shrink-0 text-[11px] font-semibold ${iso === TODAY ? "rounded-full bg-primary px-1.5" : ""}`}
                  >
                    {Number(iso.slice(8))}
                  </span>
                  {holiday && (
                    <span className="hidden min-w-0 flex-1 truncate text-[10px] leading-tight font-semibold text-rose-700 sm:block">
                      {holiday}
                    </span>
                  )}
                </span>
                {away.slice(0, SHOWN).map((a) => (
                  <span
                    key={a.name + a.start}
                    className={`mt-px block shrink-0 truncate rounded border px-1 text-[10px] leading-tight ${KIND_TONES[a.kind].chip}`}
                  >
                    {a.name}
                  </span>
                ))}
                {away.length > SHOWN && (
                  <span className="mt-0.5 truncate text-[10px] leading-tight font-semibold">
                    +{away.length - SHOWN}
                    <span className="hidden sm:inline"> more</span>
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>
      <figcaption className="flex flex-wrap gap-x-4 gap-y-1.5 border-t border-foreground/10 bg-card px-4 py-2.5 text-xs text-foreground/70">
        <span className="sr-only">
          An example month on the Work and vacations page: Finland's holidays as days off, and
          colleagues' annual leave, sick leave and a flex day, a kind of absence of the
          organisation's own, on the days they're away.
        </span>
        {Object.values(KIND_TONES).map((k) => (
          <span key={k.label} className="flex items-center gap-1.5" aria-hidden>
            <span className={`h-2.5 w-2.5 rounded-sm border ${k.chip}`} />
            {k.label}
          </span>
        ))}
        <span className="flex items-center gap-1.5" aria-hidden>
          <span className="h-2.5 w-2.5 rounded-sm border border-foreground/15 bg-foreground/[0.06]" />
          Day off
        </span>
      </figcaption>
    </figure>
  );
}

/* ---------- Access rights ---------- */

const WHO = ["You", "Supervisors", "Admins", "Colleagues"] as const;
const ACCESS: { what: string; sees: [boolean, boolean, boolean, boolean] }[] = [
  { what: "Salary and bonus results", sees: [true, true, true, false] },
  { what: "Vacation days left", sees: [true, true, true, false] },
  { what: "Skills and their levels", sees: [true, true, true, true] },
  { what: "Absences", sees: [true, true, true, true] },
  { what: "Career step", sees: [true, true, true, true] },
];

/** Who sees a person's records, as the access rights decide it. */
export function AccessTable() {
  return (
    <figure className="overflow-hidden rounded-[14px] border border-foreground/15 bg-card shadow-[0_24px_48px_-24px_rgba(0,0,0,0.25)]">
      <table className="w-full text-left text-sm">
        <caption className="border-b border-border px-4 py-3 text-left font-semibold sm:px-5">
          Who sees your records
        </caption>
        <thead>
          <tr className="border-b border-border text-xs text-foreground/60">
            <th scope="col" className="px-4 py-2.5 font-medium sm:px-5">
              <span className="sr-only">Record</span>
            </th>
            {WHO.map((w) => (
              <th key={w} scope="col" className="px-1 py-2.5 text-center font-medium sm:px-2">
                {w}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {ACCESS.map((row) => (
            <tr key={row.what} className="border-b border-border last:border-b-0">
              <th scope="row" className="px-4 py-3 font-medium sm:px-5">
                {row.what}
              </th>
              {row.sees.map((yes, i) => (
                <td key={WHO[i]} className="px-1 py-3 text-center sm:px-2">
                  {yes ? (
                    <span className="mx-auto grid h-6 w-6 place-items-center rounded-full bg-primary/45">
                      <Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden />
                    </span>
                  ) : (
                    <Minus className="mx-auto h-4 w-4 text-foreground/30" aria-hidden />
                  )}
                  <span className="sr-only">{yes ? "Yes" : "No"}</span>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <figcaption className="border-t border-border bg-foreground/[0.03] px-4 py-3 text-xs leading-relaxed text-foreground/70 sm:px-5">
        Supervisors means everyone above you in the active org chart. Only a supervisor or an Admin
        sets skill levels.
      </figcaption>
    </figure>
  );
}
