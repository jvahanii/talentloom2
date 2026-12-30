/**
 * What the assistant can look up besides recruiting: people, teams, the org
 * chart, skills, career paths, pay, bonuses, absences, aptitude tests and
 * surveys.
 *
 * Every look-up is the one the app's own pages make, with the asking person's
 * database client, so row-level security decides what comes back and the
 * figures match the pages. Nothing here writes, and tokens (invitations, test
 * and survey links) and ids never leave this file.
 */
import { tool } from "ai";
import { z } from "zod";
import { buildSummary, TESTS, type SummarySource } from "@/lib/assessments";
import { fetchPackage, fetchPackages } from "@/lib/assessmentsData";
import { coveredPeople, fetchBonuses, fetchOrgUnits, payoutOf } from "@/lib/bonuses";
import { fetchCareers, mapLevels, nextSteps, readiness } from "@/lib/careers";
import { fetchSalaryPlans } from "@/lib/chartSalaryPlans";
import { fetchLearningGroups } from "@/lib/learning";
import { fetchCharts, fetchDotted, fetchMembers, fetchNodes } from "@/lib/orgCharts";
import { fetchOrgSkills } from "@/lib/orgSkills";
import type { PulseResults } from "@/lib/pulse.functions";
import { reportsBelow } from "@/lib/reportingLine";
import {
  aggregateSalaryCosts,
  currentSalaryOf,
  fetchOrgSalaries,
  groupSalariesByUser,
  hoursPerYearFromWorkSettings,
  salaryDelta,
  salaryToMonthlyAnnual,
  type SalaryEntry,
} from "@/lib/salaries";
import { fetchMemberSkills, fetchSkillHistory, fetchSkillSpace } from "@/lib/skillLevels";
import { skillLevelLabel, skillLevelNames, type Skill } from "@/lib/skills";
import { fetchSupervisors } from "@/lib/supervisors";
import { fetchTeamGroups, fetchTeams } from "@/lib/teams";
import { cellOf, fetchTopology, type Spot } from "@/lib/topology";
import { fetchAudit, TABLE_LABELS } from "@/lib/workAudit";
import {
  addDays,
  fetchAbsences,
  fetchCustomKinds,
  fetchDaysOff,
  fetchPersonSettings,
  fetchWorkSettings,
  leaveKind,
  loadHolidays,
  makeCalendar,
  vacationBalance,
  vacationYear,
} from "@/lib/workVacations";
import { average, median, recordFields, titleMatches } from "./lookups";

/** A survey as the Surveys page lists it. */
export type SurveyInfo = {
  id: string;
  title: string;
  kind: string;
  status: string;
  description: string | null;
  roundCount: number;
  latestResponses: number;
  mine: boolean;
};

export type OrgToolsContext = {
  /** The asking person's own database client: never the service role. */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  db: any;
  orgId: string;
  userId: string;
  /** "YYYY-MM-DD" where the asking person is. */
  today: string;
  /** The Surveys page's own look-ups, which keep other people's answers anonymous. */
  surveys: {
    list: () => Promise<SurveyInfo[]>;
    results: (surveyId: string) => Promise<PulseResults>;
  };
};

const DEFAULT_ROWS = 25;
const MAX_ROWS = 100;
/** Written answers passed on per survey question, at most. */
const MAX_TEXTS = 30;
/** Test packages opened, and surveys worked out, for one look-up. */
const MAX_PACKAGES = 12;
const MAX_SURVEYS = 3;

const text = (about: string) => z.string().max(120).nullish().describe(about);
const day = (about: string) =>
  z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .nullish()
    .describe(`${about} (YYYY-MM-DD)`);
const rowLimit = z
  .number()
  .int()
  .min(1)
  .max(MAX_ROWS)
  .nullish()
  .describe("Max rows, default 25, at most 100.");

/** The ways to pick people, the same in every look-up about people. */
const WHO = {
  person: text("Only people whose name or email matches."),
  team: text("Only members of the team with this name."),
  unit: text("Only people in this org chart unit (e.g. Finance), units within it included."),
  reports_to: text("Only people below this supervisor, all the way down."),
};
type Who = { [K in keyof typeof WHO]?: string | null };

type Person = {
  id: string;
  name: string;
  email: string | null;
  title: string | null;
  admin: boolean;
  joined: string;
};

const round = (n: number) => Math.round(n * 100) / 100;
const WORK_AXIS = ["Tasks", "Features", "Whole solution", "Expanding"];
const SKILL_AXIS = ["Functional", "Multi-skill", "End-to-end", "Expanding"];
const placeName = (s: Spot | null) => {
  if (!s) return null;
  const c = cellOf(s);
  return `work: ${WORK_AXIS[c.work - 1]}, skills: ${SKILL_AXIS[c.skills - 1]}`;
};

export function createOrgTools({ db, orgId, userId, today, surveys }: OrgToolsContext) {
  /** Each source is read once for a question, however many look-ups need it. */
  const memo = new Map<string, Promise<unknown>>();
  const once = <T>(key: string, load: () => Promise<T>): Promise<T> => {
    if (!memo.has(key)) memo.set(key, load());
    return memo.get(key) as Promise<T>;
  };

  const people = () =>
    once("people", async (): Promise<Person[]> => {
      const { data: rows, error } = await db
        .from("organization_members")
        .select("user_id, role, created_at, organization_titles(name)")
        .eq("org_id", orgId);
      if (error) throw error;
      const members = (rows ?? []) as {
        user_id: string;
        role: string;
        created_at: string;
        organization_titles: { name: string } | null;
      }[];
      if (!members.length) return [];
      const { data: found, error: failed } = await db
        .from("profiles")
        .select("id, full_name, email")
        .in(
          "id",
          members.map((m) => m.user_id),
        );
      if (failed) throw failed;
      const profiles = new Map(
        ((found ?? []) as { id: string; full_name: string | null; email: string | null }[]).map(
          (p) => [p.id, p],
        ),
      );
      return members
        .map((m) => {
          const p = profiles.get(m.user_id);
          return {
            id: m.user_id,
            name: p?.full_name?.replace(/\s+/g, " ").trim() || p?.email || "Unnamed",
            email: p?.email ?? null,
            title: m.organization_titles?.name ?? null,
            admin: m.role === "admin",
            joined: m.created_at.slice(0, 10),
          };
        })
        .sort((a, b) => a.name.localeCompare(b.name));
    });
  const names = async () => {
    const byId = new Map((await people()).map((p) => [p.id, p.name]));
    return (id: string | null) => (id ? (byId.get(id) ?? "Someone who left") : null);
  };

  const supervisors = () => once("supervisors", () => fetchSupervisors(orgId, db));
  const teams = () => once("teams", () => fetchTeams(orgId, db));
  const groups = () => once("groups", () => fetchTeamGroups(orgId, db));
  const units = () => once("units", () => fetchOrgUnits(orgId, db));
  const careers = () => once("careers", () => fetchCareers(orgId, db));
  const memberSkills = () => once("skills", () => fetchMemberSkills(orgId, undefined, db));
  const levelNames = () =>
    once("levels", async () =>
      skillLevelNames((await fetchSkillSpace(orgId, false, db)).levelNames),
    );
  const salaries = () =>
    once("salaries", async () => groupSalariesByUser(await fetchOrgSalaries(orgId, db)));
  const workSettings = () => once("work", () => fetchWorkSettings(orgId, db));
  const personSettings = () => once("workPeople", () => fetchPersonSettings(orgId, db));
  const absences = () => once("absences", () => fetchAbsences(orgId, db));
  const ownKinds = () => once("kinds", () => fetchCustomKinds(orgId, db));
  const daysOff = () => once("daysOff", () => fetchDaysOff(orgId, db));

  /**
   * Whose personal records (pay, bonuses, vacation balance) the asking person
   * may see. The database withholds the rows themselves; this is so that a
   * figure isn't worked out from what is missing.
   */
  const visible = () =>
    once("visible", async () => {
      const { data } = await db.rpc("is_superuser");
      const all = data === true || (await people()).some((p) => p.id === userId && p.admin);
      const below = reportsBelow(await supervisors(), userId);
      return (id: string) => all || id === userId || below.has(id);
    });

  /** A unit's people and those of every unit within it. */
  const unitPeople = async (name: string) => {
    const all = await units();
    const inside = new Set(all.filter((u) => titleMatches(u.name, name)).map((u) => u.id));
    for (let before = -1; before !== inside.size;) {
      before = inside.size;
      for (const u of all) if (u.parent_id && inside.has(u.parent_id)) inside.add(u.id);
    }
    return new Set(all.filter((u) => inside.has(u.id)).flatMap((u) => u.people));
  };

  const matchPerson = (p: { name: string; email: string | null }, asked: string) =>
    titleMatches(`${p.name} ${p.email ?? ""}`, asked);

  /** The people a look-up is about: everyone, less what each given filter leaves out. */
  const pick = async (who: Who): Promise<Person[]> => {
    let found = await people();
    if (who.person) found = found.filter((p) => matchPerson(p, who.person!));
    if (who.team) {
      const members = new Set(
        (await teams()).filter((t) => titleMatches(t.name, who.team!)).flatMap((t) => t.members),
      );
      found = found.filter((p) => members.has(p.id));
    }
    if (who.unit) {
      const inside = await unitPeople(who.unit);
      found = found.filter((p) => inside.has(p.id));
    }
    if (who.reports_to) {
      const edges = await supervisors();
      const below = new Set(
        (await people())
          .filter((p) => matchPerson(p, who.reports_to!))
          .flatMap((boss) => [...reportsBelow(edges, boss.id)]),
      );
      found = found.filter((p) => below.has(p.id));
    }
    return found;
  };

  const cut = <T>(rows: T[], limit: number | null | undefined) =>
    rows.slice(0, limit ?? DEFAULT_ROWS);

  const skillList = (list: Skill[], levels: string[]) =>
    list.map((s) => ({
      skill: s.name,
      level: s.level,
      level_name: skillLevelLabel(s.level, levels),
    }));

  const calendarFor = async (years: number[]) => {
    const settings = await workSettings();
    const countries = [
      ...new Set([
        ...settings.countries,
        ...(await personSettings()).flatMap((p) => (p.country ? [p.country] : [])),
      ]),
    ];
    const holidays = await loadHolidays(countries, years);
    return { countries, holidays, calendar: makeCalendar(holidays, await daysOff()) };
  };

  /** A tool whose look-up may fail without ending the answer. */
  const lookup = <S extends z.ZodObject>(
    description: string,
    inputSchema: S,
    run: (input: z.infer<S>) => Promise<object>,
  ) =>
    tool({
      description,
      inputSchema,
      execute: async (input: z.infer<S>): Promise<object> => {
        try {
          return await run(input);
        } catch (error) {
          console.error(error);
          return { error: "lookup failed" };
        }
      },
    });

  return {
    organisation: lookup(
      "The organisation in brief: its name, how many people, teams and units it has, its Admins, pending invitations and requests to join.",
      z.object({}),
      async () => {
        const [org, invites, requests, all, t, g, u] = await Promise.all([
          db.from("organizations").select("name").eq("id", orgId).maybeSingle(),
          db
            .from("organization_invites")
            .select("email, expires_at")
            .eq("org_id", orgId)
            .is("accepted_at", null)
            .gt("expires_at", new Date().toISOString()),
          db.from("organization_join_requests").select("id").eq("org_id", orgId),
          people(),
          teams(),
          groups(),
          units(),
        ]);
        return {
          name: org.data?.name ?? null,
          people: all.length,
          admins: all.filter((p) => p.admin).map((p) => p.name),
          teams: t.length,
          teams_of_teams: g.length,
          units_on_active_org_chart: u.length,
          pending_invitations: ((invites.data ?? []) as { email: string | null }[]).map(
            (i) => i.email ?? "share link",
          ),
          requests_to_join: (requests.data ?? []).length,
        };
      },
    ),

    list_people: lookup(
      "The organisation's people: name, email, title, access rights, date joined, supervisors, direct reports, teams, units and career step. Use for who someone is, who supervises whom, who is in a team or unit, and how many people there are.",
      z.object({ ...WHO, limit: rowLimit }),
      async ({ limit, ...who }) => {
        const [found, nameOf, edges, t, u, c] = await Promise.all([
          pick(who),
          names(),
          supervisors(),
          teams(),
          units(),
          careers(),
        ]);
        const stepName = new Map(c.steps.map((s) => [s.id, s.name]));
        const rows = cut(found, limit).map((p) => ({
          name: p.name,
          email: p.email,
          title: p.title,
          access_rights: p.admin ? "Admin" : "User",
          joined: p.joined,
          supervisors: edges
            .filter((e) => e.person_id === p.id)
            .map((e) => nameOf(e.supervisor_id)),
          direct_reports: edges
            .filter((e) => e.supervisor_id === p.id)
            .map((e) => nameOf(e.person_id)),
          teams: t.filter((x) => x.members.includes(p.id)).map((x) => x.name),
          units: u
            .filter((x) => x.people.includes(p.id))
            .map((x) => `${x.name} (${x.head === p.id ? "head" : "member, not head"})`),
          career_step:
            stepName.get(c.assignments.find((a) => a.person_id === p.id)?.step_id ?? "") ?? null,
        }));
        return { total: found.length, returned: rows.length, people: rows };
      },
    ),

    list_teams: lookup(
      "Teams with their members, teams of teams, and each team's place on the Org topology map now and as a target.",
      z.object({ team: text("Only teams or teams of teams whose name matches."), limit: rowLimit }),
      async ({ team, limit }) => {
        const [t, g, places, nameOf] = await Promise.all([
          teams(),
          groups(),
          fetchTopology(orgId, db),
          names(),
        ]);
        const found = t.filter((x) => !team || titleMatches(x.name, team));
        const rows = cut(found, limit).map((x) => {
          const place = places.find((p) => p.teamId === x.id);
          return {
            name: x.name,
            description: x.description,
            members: x.members.map(nameOf),
            topology_now: placeName(place?.now ?? null),
            topology_target: placeName(place?.target ?? null),
          };
        });
        return {
          total: found.length,
          returned: rows.length,
          teams: rows,
          teams_of_teams: g
            .filter((x) => !team || titleMatches(x.name, team))
            .map((x) => ({
              name: x.name,
              description: x.description,
              teams: x.teams.map((id) => t.find((y) => y.id === id)?.name ?? "a removed team"),
            })),
        };
      },
    ),

    org_chart: lookup(
      "An org chart: its units (what each is part of, its head and members), its roles (who holds each and reports to whom), and pay changes planned on it. Use for who heads a unit. The active chart unless another is named; also lists every chart with its status (active, past, planned).",
      z.object({
        chart: text("Another chart by name. Leave out for the active one."),
        unit: text("Only units whose name matches, and the roles in them."),
      }),
      async ({ chart, unit }) => {
        const charts = await fetchCharts(orgId, db);
        const list = charts.map((c) => ({ name: c.name, status: c.status }));
        const chosen = chart
          ? charts.find((c) => titleMatches(c.name, chart))
          : charts.find((c) => c.status === "active");
        if (!chosen) return { charts: list, note: "No such chart, or none is active." };
        const [nodes, members, dotted, plans, nameOf] = await Promise.all([
          fetchNodes(chosen.id, db),
          fetchMembers(chosen.id, db),
          fetchDotted(chosen.id, db),
          chosen.status === "active" ? [] : fetchSalaryPlans(chosen.id, db),
          names(),
        ]);
        const node = new Map(nodes.map((n) => [n.id, n]));
        const boxName = (id: string | null) => (id ? (node.get(id)?.role ?? null) : null);
        // A person's current name, or the one typed on the chart.
        const known = new Set((await people()).map((p) => p.id));
        const holder = (id: string | null, typed: string | null) =>
          id && known.has(id) ? nameOf(id) : typed;
        const wanted = nodes.filter(
          (n) => n.kind === "unit" && (!unit || titleMatches(n.role, unit)),
        );
        const wantedIds = new Set(wanted.map((n) => n.id));
        const roles = nodes.filter(
          (n) => n.kind === "role" && (!unit || (n.unit_id && wantedIds.has(n.unit_id))),
        );
        return {
          charts: list,
          chart: chosen.name,
          status: chosen.status,
          units_total: wanted.length,
          units: wanted.slice(0, MAX_ROWS).map((n) => ({
            name: n.role,
            part_of: boxName(n.parent_id),
            head: holder(n.person_id, n.person_name) ?? "nobody",
            members: members
              .filter((m) => m.node_id === n.id)
              .map((m) => holder(m.person_id, m.person_name)),
            note: n.note,
          })),
          roles_total: roles.length,
          roles: roles.slice(0, MAX_ROWS).map((n) => ({
            role: n.role,
            held_by: holder(n.person_id, n.person_name) ?? "nobody",
            unit: boxName(n.unit_id),
            reports_to: boxName(n.parent_id),
            reports_to_person: n.parent_id
              ? holder(
                  node.get(n.parent_id)?.person_id ?? null,
                  node.get(n.parent_id)?.person_name ?? null,
                )
              : null,
            also_reports_to: dotted
              .filter((d) => d.role_id === n.id)
              .map((d) => boxName(d.reports_to_id)),
            note: n.note,
          })),
          planned_pay_changes: plans.slice(0, MAX_ROWS).map((p) => ({
            person: nameOf(p.user_id),
            amount: p.amount,
            currency: p.currency,
            period: p.period,
            from: p.effective_date,
          })),
        };
      },
    ),

    people_skills: lookup(
      "People's skills with levels. Use for who knows something, how well, and what someone can do. Without a skill it returns all skills of the people asked about.",
      z.object({
        ...WHO,
        skill: text("Only people who have this skill."),
        min_level: z
          .number()
          .int()
          .min(1)
          .max(7)
          .nullish()
          .describe("Only this level or higher in the skill; 1 is the lowest."),
        limit: rowLimit,
      }),
      async ({ skill, min_level, limit, ...who }) => {
        const [found, skills, levels] = await Promise.all([
          pick(who),
          memberSkills(),
          levelNames(),
        ]);
        const rows = found
          .map((p) => ({
            name: p.name,
            list: (skills.get(p.id) ?? []).filter(
              (s) =>
                (!skill || titleMatches(s.name, skill)) &&
                (!min_level || (s.level ?? 0) >= min_level),
            ),
          }))
          .filter((r) => r.list.length || (!skill && !min_level));
        if (skill)
          rows.sort(
            (a, b) =>
              Math.max(...b.list.map((s) => s.level ?? 0)) -
              Math.max(...a.list.map((s) => s.level ?? 0)),
          );
        const shown = cut(rows, limit);
        return {
          levels: levels.map((name, i) => `${i + 1} = ${name}`),
          total: rows.length,
          returned: shown.length,
          people: shown.map((r) => ({ name: r.name, skills: skillList(r.list, levels) })),
        };
      },
    ),

    skills_overview: lookup(
      "Every skill in the organisation: how many people have it, the average level, how many are on each level, whether it is strategic, and who learns it together. Use for strengths, gaps and strategic skills.",
      z.object({
        skill: text("Only skills whose name matches."),
        strategic_only: z.boolean().nullish(),
        limit: rowLimit,
      }),
      async ({ skill, strategic_only, limit }) => {
        const [all, skills, listed, learning, levels, nameOf] = await Promise.all([
          people(),
          memberSkills(),
          fetchOrgSkills(orgId, db),
          fetchLearningGroups(orgId, db),
          levelNames(),
          names(),
        ]);
        const byName = new Map<
          string,
          { skill: string; strategic: boolean; levels: (number | null)[] }
        >();
        for (const s of listed)
          byName.set(s.name.toLowerCase(), { skill: s.name, strategic: s.strategic, levels: [] });
        for (const p of all)
          for (const s of skills.get(p.id) ?? []) {
            const key = s.name.toLowerCase();
            const entry = byName.get(key) ?? { skill: s.name, strategic: false, levels: [] };
            entry.levels.push(s.level);
            byName.set(key, entry);
          }
        const found = [...byName.values()]
          .filter(
            (s) => (!skill || titleMatches(s.skill, skill)) && (!strategic_only || s.strategic),
          )
          .sort((a, b) => b.levels.length - a.levels.length || a.skill.localeCompare(b.skill));
        const rows = cut(found, limit).map((s) => {
          const set = s.levels.filter((l): l is number => l !== null);
          return {
            skill: s.skill,
            strategic: s.strategic,
            people: s.levels.length,
            average_level: average(set),
            people_by_level: Object.fromEntries(
              levels.map((name, i) => [
                name,
                set.filter((l) => Math.min(l, levels.length) === i + 1).length,
              ]),
            ),
            learning_together: learning
              .filter((g) => g.topic.toLowerCase() === s.skill.toLowerCase())
              .map((g) => g.members.map(nameOf)),
          };
        });
        return {
          people_in_all: all.length,
          total: found.length,
          returned: rows.length,
          skills: rows,
        };
      },
    ),

    skill_changes: lookup(
      "How people's skill levels have changed over time, newest first.",
      z.object({
        ...WHO,
        skill: text("Only this skill."),
        since: day("Only changes from this day on"),
        limit: rowLimit,
      }),
      async ({ skill, since, limit, ...who }) => {
        const [found, levels, nameOf] = await Promise.all([pick(who), levelNames(), names()]);
        const history = await fetchSkillHistory(
          orgId,
          found.map((p) => p.id),
          db,
        );
        const rows = history
          .map((h) => ({ ...h, date: new Date(h.at).toISOString().slice(0, 10) }))
          .filter((h) => (!skill || titleMatches(h.skill, skill)) && (!since || h.date >= since))
          .reverse();
        const shown = cut(rows, limit);
        return {
          total: rows.length,
          returned: shown.length,
          changes: shown.map((h) => ({
            date: h.date,
            person: nameOf(h.userId),
            skill: h.skill,
            level: h.removed ? "removed" : (skillLevelLabel(h.level, levels) ?? "no level"),
          })),
        };
      },
    ),

    career_map: lookup(
      "The career map: job families, levels and steps, with the skills and pay range each step asks for, where one can go from it, and who is on it.",
      z.object({
        family: text("Only steps in this job family."),
        step: text("Only steps whose name matches."),
        limit: rowLimit,
      }),
      async ({ family, step, limit }) => {
        const [c, levels, nameOf] = await Promise.all([careers(), levelNames(), names()]);
        const familyOf = new Map(c.tracks.map((t) => [t.id, t.name]));
        const levelOf = new Map(mapLevels(c).map((l) => [l.rank, l.name]));
        const found = c.steps.filter(
          (s) =>
            (!family || titleMatches(familyOf.get(s.track_id), family)) &&
            (!step || titleMatches(s.name, step)),
        );
        const rows = cut(found, limit).map((s) => {
          const next = nextSteps(c, s.id);
          return {
            step: s.name,
            family: familyOf.get(s.track_id) ?? null,
            level: levelOf.get(s.level) ?? s.level,
            description: s.description,
            pay_range:
              s.salary_min === null && s.salary_max === null
                ? null
                : `${s.salary_min ?? "?"}–${s.salary_max ?? "?"} ${s.currency}, ${s.salary_period}`,
            asks_for: c.skills
              .filter((k) => k.step_id === s.id)
              .map((k) => `${k.skill}: at least ${skillLevelLabel(k.min_level, levels)}`),
            next_steps_up: next.up.map((x) => x.name),
            moves_to_other_steps: next.sideways.map((x) => x.step.name),
            people: c.assignments.filter((a) => a.step_id === s.id).map((a) => nameOf(a.person_id)),
          };
        });
        return {
          families: c.tracks.map((t) => t.name),
          total: found.length,
          returned: rows.length,
          steps: rows,
        };
      },
    ),

    career_progress: lookup(
      "Where people are on the career map, and which skills they still lack for the next steps or for a named step. Closest to ready first. Readiness can't be told for a step that asks for no skills. Use for who is ready for a step and what someone should learn.",
      z.object({
        ...WHO,
        target_step: text("Compare with this step instead of each person's own next steps."),
        limit: rowLimit,
      }),
      async ({ target_step, limit, ...who }) => {
        const [found, c, skills, levels] = await Promise.all([
          pick(who),
          careers(),
          memberSkills(),
          levelNames(),
        ]);
        const targets = target_step
          ? c.steps.filter((s) => titleMatches(s.name, target_step))
          : null;
        const rows = found
          .map((p) => {
            const at = c.assignments.find((a) => a.person_id === p.id);
            const next = at ? nextSteps(c, at.step_id) : null;
            const steps =
              targets ?? (next ? [...next.up, ...next.sideways.map((x) => x.step)] : []);
            return {
              name: p.name,
              step: c.steps.find((s) => s.id === at?.step_id)?.name ?? null,
              since: at?.since ?? null,
              compared_with: steps.map((s) => {
                const r = readiness(
                  skills.get(p.id) ?? [],
                  c.skills.filter((k) => k.step_id === s.id),
                );
                if (!r.total)
                  return { step: s.name, note: "asks for no skills yet, so readiness is unknown" };
                return {
                  step: s.name,
                  skills_met: `${r.met} of ${r.total}`,
                  percent: r.pct,
                  missing: r.missing.map(
                    (m) =>
                      `${m.skill}: needs ${skillLevelLabel(m.need, levels)}, has ${skillLevelLabel(m.have, levels) ?? "none"}`,
                  ),
                };
              }),
            };
          })
          .filter((r) => r.step || targets || who.person);
        const best = (r: (typeof rows)[0]) =>
          Math.max(-1, ...r.compared_with.map((x) => x.percent ?? -1));
        rows.sort((a, b) => best(b) - best(a));
        // Kept apart, so that "unknown" is never read as "nothing missing".
        const known = rows.filter((r) => best(r) >= 0);
        const shown = cut(known, limit);
        return {
          total: known.length,
          returned: shown.length,
          people: shown,
          readiness_unknown: rows
            .filter((r) => best(r) < 0)
            .map((r) => ({
              name: r.name,
              step: r.step,
              since: r.since,
              why: r.compared_with.length
                ? `no skills have been set for ${r.compared_with.map((x) => x.step).join(", ")}`
                : "no next step on the map",
            })),
        };
      },
    ),

    salaries: lookup(
      "People's current salaries with the latest change, and the total, average and median pay of the people asked about (all of them, also when the list is cut), and by team or unit when grouped. Use for pay, pay costs and pay rises. Sums are ready: never add them up yourself.",
      z.object({
        ...WHO,
        order: z
          .enum(["highest", "lowest", "latest_change", "name"])
          .nullish()
          .describe("Default highest."),
        group_by: z
          .enum(["team", "unit"])
          .nullish()
          .describe("Also the pay costs of each team or org chart unit, side by side."),
        with_history: z.boolean().nullish().describe("Also every earlier and coming salary."),
        limit: rowLimit,
      }),
      async ({ order, group_by, with_history, limit, ...who }) => {
        const [found, byUser, settings, sees] = await Promise.all([
          pick(who),
          salaries(),
          workSettings(),
          visible(),
        ]);
        const hours = hoursPerYearFromWorkSettings(settings);
        const seen = found.filter((p) => sees(p.id));
        const plain = (e: SalaryEntry) => ({
          amount: e.amount,
          currency: e.currency,
          period: e.period,
          from: e.effective_date,
        });
        const rows = seen.map((p) => {
          const entries = byUser.get(p.id) ?? [];
          const current = currentSalaryOf(entries, today);
          const before = current
            ? entries[entries.findIndex((e) => e.id === current.entry.id) + 1]
            : undefined;
          const change = current ? salaryDelta(current.entry, before) : null;
          return {
            name: p.name,
            entries,
            current,
            change,
            cost: current ? salaryToMonthlyAnnual(current.entry, hours) : null,
          };
        });
        const priced = rows.filter((r) => r.cost);
        const by: Record<string, (a: (typeof rows)[0], b: (typeof rows)[0]) => number> = {
          highest: (a, b) => b.cost!.annual - a.cost!.annual,
          lowest: (a, b) => a.cost!.annual - b.cost!.annual,
          latest_change: (a, b) =>
            b.current!.entry.effective_date.localeCompare(a.current!.entry.effective_date),
          name: (a, b) => a.name.localeCompare(b.name),
        };
        priced.sort(by[order ?? "highest"]);
        const shown = cut(priced, limit);
        const costOf = (ids: string[]) =>
          aggregateSalaryCosts(
            ids.map((id) => ({ key: id, personId: id })),
            byUser,
            hours,
            today,
          );
        const totals = costOf(seen.map((p) => p.id)).totals;
        const seenIds = new Set(seen.map((p) => p.id));
        const groupsOf =
          group_by === "team"
            ? (await teams()).map((t) => ({ name: t.name, members: t.members }))
            : group_by === "unit"
              ? (await units()).map((u) => ({ name: u.name, members: u.people }))
              : null;
        return {
          people_asked_about: found.length,
          with_a_salary: priced.length,
          not_visible_to_the_user: found.length - seen.length,
          without_a_salary: cut(
            rows.filter((r) => !r.cost).map((r) => r.name),
            limit,
          ),
          pay_by_currency: totals.map((t) => {
            const monthly = priced
              .filter((r) => r.cost!.currency === t.currency)
              .map((r) => r.cost!.monthly);
            return {
              currency: t.currency,
              people: monthly.length,
              total_per_month: round(t.monthly),
              total_per_year: round(t.annual),
              average_per_month: average(monthly),
              median_per_month: median(monthly),
            };
          }),
          // Someone in two groups counts in both, so these can add up to more than the total.
          by_group: groupsOf
            ?.map((g) => ({
              [group_by!]: g.name,
              ...costOf(g.members.filter((id) => seenIds.has(id))),
            }))
            .filter((g) => g.pricedCount)
            .map(({ totals: sums, peopleCount, pricedCount, ...g }) => ({
              ...g,
              people: peopleCount,
              with_a_salary: pricedCount,
              pay: sums.map((t) => ({
                currency: t.currency,
                per_month: round(t.monthly),
                per_year: round(t.annual),
              })),
            })),
          returned: shown.length,
          salaries: shown.map((r) => ({
            name: r.name,
            ...plain(r.current!.entry),
            not_yet_in_force: r.current!.scheduled || undefined,
            change_from_previous: r.change?.comparable
              ? { amount: round(r.change.diff), percent: r.change.pct && round(r.change.pct) }
              : undefined,
            history: with_history
              ? r.entries.map((e) => ({ ...plain(e), note: e.note }))
              : undefined,
          })),
        };
      },
    ),

    bonuses: lookup(
      "Bonus schemes: period, status, measures with weights and results, who each covers, and each person's target and payout. Totals are ready: never add them up yourself.",
      z.object({ ...WHO, scheme: text("Only schemes whose name matches."), limit: rowLimit }),
      async ({ scheme, limit, ...who }) => {
        const [b, all, found, byUser, settings, sees, u, t, g, nameOf] = await Promise.all([
          fetchBonuses(orgId, db),
          people(),
          pick(who),
          salaries(),
          workSettings(),
          visible(),
          units(),
          teams(),
          groups(),
          names(),
        ]);
        const hours = hoursPerYearFromWorkSettings(settings);
        const asked = new Set(found.map((p) => p.id));
        const chosen = b.schemes.filter((s) => !scheme || titleMatches(s.name, scheme));
        return {
          total: chosen.length,
          schemes: chosen.slice(0, 20).map((s) => {
            const criteria = b.criteria.filter((c) => c.scheme_id === s.id);
            const covered = [
              ...coveredPeople({
                targets: b.targets.filter((x) => x.scheme_id === s.id),
                members: all.map((p) => p.id),
                units: u,
                teams: t,
                groups: g,
              }).entries(),
            ].filter(([id]) => asked.has(id));
            const rows = covered
              .filter(([id]) => sees(id))
              .map(([id, via]) => {
                const now = currentSalaryOf(byUser.get(id) ?? [], today);
                const cost = now ? salaryToMonthlyAnnual(now.entry, hours) : null;
                const pay = payoutOf({
                  scheme: s,
                  criteria,
                  results: b.results.filter((r) => r.scheme_id === s.id && r.person_id === id),
                  participant: b.participants.find(
                    (p) => p.scheme_id === s.id && p.person_id === id,
                  ) ?? { scheme_id: s.id, person_id: id, target_override: null },
                  annualSalary: cost ? { amount: cost.annual, currency: cost.currency } : null,
                });
                return { name: nameOf(id), via, pay };
              })
              .sort((x, y) => (x.name ?? "").localeCompare(y.name ?? ""));
            const sums = new Map<string, number>();
            for (const r of rows)
              if (r.pay.payout !== null)
                sums.set(r.pay.currency, (sums.get(r.pay.currency) ?? 0) + r.pay.payout);
            return {
              name: s.name,
              description: s.description,
              status: s.status,
              from: s.start_date,
              to: s.end_date,
              target:
                s.kind === "percent" ? `${s.target} % of annual pay` : `${s.target} ${s.currency}`,
              nothing_paid_below_percent: s.threshold_pct,
              paid_at_most_percent_of_target: s.max_payout_pct,
              measures: criteria.map((c) => ({
                name: c.name,
                weight: c.weight,
                measured_for: c.scope === "company" ? "the whole company" : "each person",
                company_result_percent: c.scope === "company" ? c.company_achievement : undefined,
              })),
              people_covered: covered.length,
              total_payout: Object.fromEntries([...sums].map(([k, v]) => [k, round(v)])),
              people: cut(rows, limit).map((r) => ({
                name: r.name,
                covered_through: r.via,
                achievement_percent: r.pay.achievement === null ? null : round(r.pay.achievement),
                target_amount: r.pay.targetAmount === null ? null : round(r.pay.targetAmount),
                payout: r.pay.payout,
                currency: r.pay.currency,
                state: r.pay.state,
                results_missing: r.pay.missing,
              })),
            };
          }),
        };
      },
    ),

    absences: lookup(
      "Who is away and when: vacations, sick leaves, family leaves and other absences that touch a period, with the working days they take in it. By default from today to 60 days ahead; for past absences give the dates.",
      z.object({
        ...WHO,
        from: day("First day of the period"),
        to: day("Last day of the period"),
        kind: text("Only this kind, e.g. 'annual', 'sick' or 'parental'."),
        limit: rowLimit,
      }),
      async ({ from, to, kind, limit, ...who }) => {
        const start = from ?? today;
        const end = to ?? addDays(start > today ? start : today, 60);
        const [found, all, own, settings, persons] = await Promise.all([
          pick(who),
          absences(),
          ownKinds(),
          workSettings(),
          personSettings(),
        ]);
        const byId = new Map(found.map((p) => [p.id, p.name]));
        const matching = all.filter(
          (a) =>
            byId.has(a.person_id) &&
            a.start_date <= end &&
            a.end_date >= start &&
            (!kind || titleMatches(leaveKind(a.kind, own).label, kind)),
        );
        const firstYear = Number(start.slice(0, 4));
        const years = Math.max(1, Math.min(10, Number(end.slice(0, 4)) - firstYear + 1));
        const { calendar } = await calendarFor(
          Array.from({ length: years }, (_, i) => firstYear + i),
        );
        const daysIn = (a: (typeof all)[0]) => {
          const p = persons.find((x) => x.person_id === a.person_id);
          return calendar.workingDays(
            a.start_date > start ? a.start_date : start,
            a.end_date < end ? a.end_date : end,
            p?.country ?? settings.countries[0]!,
            p?.work_days ?? settings.work_days,
          );
        };
        const shown = cut(matching, limit);
        return {
          from: start,
          to: end,
          total: matching.length,
          people_away_today: [
            ...new Set(
              all
                .filter(
                  (a) => byId.has(a.person_id) && a.start_date <= today && a.end_date >= today,
                )
                .map((a) => byId.get(a.person_id)),
            ),
          ],
          returned: shown.length,
          absences: shown.map((a) => ({
            person: byId.get(a.person_id),
            kind: leaveKind(a.kind, own).label,
            from: a.start_date,
            to: a.end_date,
            working_days_in_period: daysIn(a),
            // Free text may be delicate: passed on only when asked about someone by name.
            note: who.person ? a.note : undefined,
          })),
        };
      },
    ),

    vacation_balances: lookup(
      "Vacation days earned, used (planned ones included) and left in the current vacation year.",
      z.object({ ...WHO, limit: rowLimit }),
      async ({ limit, ...who }) => {
        const [found, settings, persons, all, own, sees] = await Promise.all([
          pick(who),
          workSettings(),
          personSettings(),
          absences(),
          ownKinds(),
          visible(),
        ]);
        const period = vacationYear(today, settings.accrual_year_start);
        const { calendar } = await calendarFor([
          ...new Set([Number(period.start.slice(0, 4)), Number(period.end.slice(0, 4))]),
        ]);
        const rows = found
          .filter((p) => sees(p.id))
          .map((p) => {
            const mine = persons.find((x) => x.person_id === p.id);
            const b = vacationBalance({
              today,
              settings,
              person: mine,
              absences: all.filter((a) => a.person_id === p.id),
              calendar,
              country: mine?.country ?? settings.countries[0]!,
              workDays: mine?.work_days ?? settings.work_days,
              ownKinds: own,
            });
            return { name: p.name, earned: b.earned, used_or_planned: b.used, left: b.left };
          })
          .sort((a, b) => b.left - a.left);
        const shown = cut(rows, limit);
        return {
          vacation_year: period,
          not_visible_to_the_user: found.length - rows.length,
          total: rows.length,
          returned: shown.length,
          balances: shown,
        };
      },
    ),

    working_time: lookup(
      "Working time: the organisation's working days and hours, countries, vacation days earned a month, kinds of absence it has added, people with their own country or hours, and public holidays and own days off in a period (by default the next 90 days).",
      z.object({ from: day("First day"), to: day("Last day") }),
      async ({ from, to }) => {
        const start = from ?? today;
        const wanted = to ?? addDays(start, 90);
        // A year at most, so the list stays readable.
        const end = wanted > addDays(start, 366) ? addDays(start, 366) : wanted;
        const [settings, persons, own, nameOf, off] = await Promise.all([
          workSettings(),
          personSettings(),
          ownKinds(),
          names(),
          daysOff(),
        ]);
        const { countries, holidays, calendar } = await calendarFor([
          ...new Set([Number(start.slice(0, 4)), Number(end.slice(0, 4))]),
        ]);
        const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
        const dayNames = (days: number[] | null) => days?.map((d) => weekdays[d - 1]) ?? null;
        return {
          working_days: dayNames(settings.work_days),
          hours_per_day: settings.hours_per_day,
          countries: settings.countries,
          vacation_days_earned_per_month: settings.accrual_per_month,
          vacation_year_starts_in_month: settings.accrual_year_start,
          own_kinds_of_absence: own.filter((k) => !k.custom?.archived).map((k) => k.label),
          people_with_own_settings: persons
            .filter((p) => p.country || p.work_days || p.hours_per_day)
            .slice(0, MAX_ROWS)
            .map((p) => ({
              name: nameOf(p.person_id),
              country: p.country,
              working_days: dayNames(p.work_days),
              hours_per_day: p.hours_per_day,
            })),
          from: start,
          to: end,
          public_holidays: countries.flatMap((country) =>
            [...new Set(holidays.map((h) => h.date))]
              .filter((d) => d >= start && d <= end)
              .sort()
              .flatMap((date) =>
                calendar
                  .holidaysOn(date, country)
                  .filter((h) => h.type === "public" || h.type === "bank")
                  .map((h) => ({ date, country, name: h.name, day_off: h.off })),
              ),
          ),
          own_days: off.map((d) => ({
            date: d.day,
            name: d.name,
            every_year: d.every_year,
            kind: d.kind === "working_day" ? "holiday worked" : "day off",
          })),
        };
      },
    ),

    working_time_changes: lookup(
      "Who changed absences, holidays, personal or organisation-wide working time, when, and from what to what; newest first.",
      z.object({ person: text("Only changes to this person's records."), limit: rowLimit }),
      async ({ person, limit }) => {
        const [found, nameOf, own] = await Promise.all([pick({ person }), names(), ownKinds()]);
        const one = person && found.length === 1 ? found[0]!.id : undefined;
        const asked = new Set(found.map((p) => p.id));
        const rows = (
          await fetchAudit(
            orgId,
            { limit: person && !one ? 1000 : (limit ?? DEFAULT_ROWS), personId: one },
            db,
          )
        ).filter((e) => !person || (e.person_id && asked.has(e.person_id)));
        const fields = (row: Record<string, unknown> | null) => {
          const out = recordFields(row);
          if (out && typeof out["kind"] === "string" && row?.["start_date"])
            out["kind"] = leaveKind(out["kind"], own).label;
          return out;
        };
        return {
          changes: cut(rows, limit).map((e) => ({
            at: e.changed_at,
            what: TABLE_LABELS[e.table_name],
            person: nameOf(e.person_id),
            action: e.action,
            by: nameOf(e.changed_by),
            before: fields(e.old_row),
            after: fields(e.new_row),
          })),
        };
      },
    ),

    aptitude_tests: lookup(
      "Aptitude test packages: tests, deadline, how many were invited and finished, and each person's results by test, the average, the personality profile and the integrity verdict; best average first.",
      z.object({
        package: text("Only packages whose name or position matches."),
        person: text("Only this test taker."),
        limit: rowLimit,
      }),
      async ({ package: asked, person, limit }) => {
        const packages = await fetchPackages(orgId, db);
        const positions = packages.some((p) => p.requisition_id)
          ? await db.from("requisitions").select("id, title").eq("org_id", orgId)
          : { data: [] };
        const titleOf = new Map(
          ((positions.data ?? []) as { id: string; title: string }[]).map((r) => [r.id, r.title]),
        );
        const chosen = packages.filter(
          (p) =>
            !asked ||
            titleMatches(p.name, asked) ||
            titleMatches(titleOf.get(p.requisition_id ?? ""), asked),
        );
        const opened = await Promise.all(
          chosen.slice(0, MAX_PACKAGES).map((p) => fetchPackage(p.id, db)),
        );
        const rows = chosen
          .map((p) => {
            const full = opened.find((o) => o.pkg?.id === p.id);
            const takers = (full?.invites ?? []).filter((i) => !person || matchPerson(i, person));
            return {
              package: p.name,
              position: titleOf.get(p.requisition_id ?? "") ?? null,
              tests: p.tests.map((t) => TESTS[t.test].name),
              deadline: p.deadline,
              invited: p.counts.invited,
              finished: p.counts.done,
              people: full
                ? cut(
                    takers
                      .map((i) => {
                        const s = buildSummary(
                          p.tests,
                          full.results.filter((r) => r.invite_id === i.id) as SummarySource[],
                          true,
                        );
                        return {
                          name: i.name,
                          finished_at: i.completed_at,
                          average_percent_right: s.averagePercent,
                          tests: s.lines.map((l) => ({
                            test: l.name,
                            result: l.result,
                            percent_right: l.percent,
                            time: l.time,
                            traits: l.traits.length ? l.traits : undefined,
                            integrity: l.integrity?.verdictLabel,
                          })),
                        };
                      })
                      .sort(
                        (x, y) => (y.average_percent_right ?? -1) - (x.average_percent_right ?? -1),
                      ),
                    limit,
                  )
                : undefined,
            };
          })
          .filter((r) => !person || r.people?.length);
        return {
          total: rows.length,
          results_given_for: opened.length,
          packages: rows.slice(0, limit ?? DEFAULT_ROWS),
        };
      },
    ),

    surveys: lookup(
      "Pulse surveys and interviews the user can open: status, rounds, number of answers, and results by round of the named ones, or of the latest answered one (latest_answered_survey, listed first) when none is named: the averages of what is measured, each question's average and spread of answers, and written answers without names. Who answered what is never available.",
      z.object({ title: text("Only surveys whose title matches.") }),
      async ({ title }) => {
        const [all, links] = await Promise.all([
          surveys.list(),
          db.from("pulse_survey_orgs").select("survey_id, org_id"),
        ]);
        if (links.error) throw links.error;
        const linked = (links.data ?? []) as { survey_id: string; org_id: string }[];
        // This organisation's surveys, and the user's own that belong to none.
        const here = all.filter((s) => {
          const orgs = linked.filter((l) => l.survey_id === s.id).map((l) => l.org_id);
          return orgs.includes(orgId) || (!orgs.length && s.mine);
        });
        const chosen = here.filter((s) => !title || titleMatches(s.title, title));
        // The list comes latest changed first.
        const answered = title ? chosen : chosen.filter((s) => s.latestResponses > 0).slice(0, 1);
        const results = new Map(
          await Promise.all(
            answered
              .slice(0, MAX_SURVEYS)
              .map(async (s) => [s.id, await surveys.results(s.id)] as const),
          ),
        );
        return {
          total: chosen.length,
          latest_answered_survey: answered[0]?.title ?? "none",
          // Those with results first.
          surveys: [...answered, ...chosen.filter((s) => !answered.includes(s))]
            .slice(0, MAX_ROWS)
            .map((s) => {
              const r = results.get(s.id);
              return {
                title: s.title,
                kind: s.kind,
                status: s.status,
                description: s.description,
                rounds: s.roundCount,
                answers_in_latest_round: s.latestResponses,
                results: r && {
                  rounds: r.rounds.map((x) => ({
                    round: x.number,
                    opened: x.opens_on,
                    answers: x.responses,
                  })),
                  measured: r.measures.map((m) => ({
                    name: m.name,
                    average_by_round: m.means.map((n) => n && round(n)),
                    change_from_previous_round: m.delta && round(m.delta),
                  })),
                  questions: r.questions.map((q) => {
                    const latest = q.stats[q.stats.length - 1];
                    return {
                      question: q.prompt,
                      type: q.type,
                      [q.type === "yesno" ? "yes_percent_by_round" : "average_by_round"]:
                        q.stats.map((x) => x.mean && round(x.mean)),
                      latest_round_answers: latest?.count ?? 0,
                      latest_round_spread: latest?.distribution,
                      latest_round_written_answers: latest?.texts.slice(0, MAX_TEXTS),
                    };
                  }),
                },
              };
            }),
        };
      },
    ),
  };
}
