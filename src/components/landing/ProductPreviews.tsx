import type { ReactNode } from "react";
import { Building2, Check, Minus, Star } from "lucide-react";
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

/** The Skills page in an app window, with a line that explains the learning groups. */
export function SkillsWindow() {
  return (
    <figure className={FRAME}>
      <WindowBar right={<span>6 people · 3 skills</span>}>
        <span className="font-semibold">Skills</span>
        <span className="hidden text-foreground/55 sm:inline">Development</span>
        <span className="hidden text-foreground/55 md:inline">Org topology map</span>
      </WindowBar>
      <div className="grid gap-3 p-3 sm:grid-cols-3 sm:p-4">
        {SAMPLE.map((c, i) => (
          <div key={c.skill} className={i === 2 ? "hidden sm:block" : ""}>
            <SampleSkillCard {...c} />
          </div>
        ))}
      </div>
      <figcaption className="flex items-start gap-2 border-t border-foreground/10 bg-card px-4 py-2.5 text-xs leading-relaxed text-foreground/70">
        <span className="sr-only">Example skill cards from the Skills page. </span>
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
        <span className="font-semibold">Candidate flow</span>
      </WindowBar>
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
        Example candidate flow for a UX Designer position: candidates in the Applied, Screen,
        Interview and Offer stages, each with their source and rating. One candidate is being
        dragged from Interview to Offer.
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
      <WindowBar
        right={
          <>
            <span className="hidden sm:inline">Show salaries</span>
            <span className="flex h-4 w-7 items-center justify-end rounded-full bg-[#e86fa6] p-0.5">
              <span className="h-3 w-3 rounded-full bg-card" />
            </span>
          </>
        }
      >
        <span className="font-semibold">Org chart</span>
        <span className="flex items-center gap-1 truncate rounded-full border border-border bg-background px-2 py-0.5 text-xs">
          2027 plan
          <span className="rounded-full bg-amber-200/80 px-1.5 text-[10px] font-semibold uppercase tracking-wide text-amber-900">
            planned
          </span>
        </span>
      </WindowBar>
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
        Example planned org chart with salaries shown: a company unit with Product, Sales and
        Finance under it, each with its head, members and monthly salary cost. Planned raises in
        Product and Finance make the plan cost €4,300 a month more than today.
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
