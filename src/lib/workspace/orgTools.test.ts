import { test } from "node:test";
import { deepStrictEqual, ok, strictEqual } from "node:assert";
import { createOrgTools } from "./orgTools.server";
import { average, median, recordFields } from "./lookups";

type Row = Record<string, unknown>;

/** Enough of a database client for the look-ups: filters by equality, and keeps what was asked. */
function fakeDb(tables: Record<string, Row[]>, superuser = true) {
  const written: string[] = [];
  const from = (table: string) => {
    let rows = tables[table] ?? [];
    const q: Record<string, unknown> = {};
    const same = () => q;
    q.select = same;
    q.order = same;
    q.limit = same;
    q.is = same;
    q.gt = same;
    q.eq = (col: string, value: unknown) => {
      rows = rows.filter((r) => !(col in r) || r[col] === value);
      return q;
    };
    q.in = (col: string, values: unknown[]) => {
      rows = rows.filter((r) => values.includes(r[col]));
      return q;
    };
    q.maybeSingle = () => Promise.resolve({ data: rows[0] ?? null, error: null });
    q.then = (done: (x: unknown) => unknown) => done({ data: rows, error: null });
    for (const w of ["insert", "update", "upsert", "delete"])
      q[w] = () => {
        written.push(`${w} ${table}`);
        return q;
      };
    return q;
  };
  const rpc = (fn: string) =>
    Promise.resolve({
      data: fn === "is_superuser" ? superuser : { root: "org", level_names: null, orgs: [] },
      error: null,
    });
  return { client: { from, rpc }, written };
}

const member = (id: string, role = "employee"): Row => ({
  org_id: "org",
  user_id: id,
  role,
  created_at: "2026-01-01T00:00:00Z",
  organization_titles: null,
});
const pay = (id: string, user: string, amount: number, from: string): Row => ({
  id,
  org_id: "org",
  user_id: user,
  amount,
  currency: "EUR",
  period: "monthly",
  effective_date: from,
  created_at: from,
});

const tables: Record<string, Row[]> = {
  career_tracks: [{ id: "f", org_id: "org", name: "Tech", position: 1 }],
  career_steps: [
    { id: "s1", org_id: "org", track_id: "f", name: "Junior", level: 1, currency: "EUR" },
    { id: "s2", org_id: "org", track_id: "f", name: "Senior", level: 2, currency: "EUR" },
    { id: "s3", org_id: "org", track_id: "f", name: "Principal", level: 3, currency: "EUR" },
  ],
  career_step_skills: [{ org_id: "org", step_id: "s2", skill: "SQL", min_level: 3 }],
  career_assignments: [
    { org_id: "org", person_id: "ann", step_id: "s2", since: "2026-01-01" },
    { org_id: "org", person_id: "bo", step_id: "s1", since: "2026-01-01" },
  ],
  org_charts: [{ id: "c", org_id: "org", name: "Now", status: "active" }],
  org_chart_nodes: [
    { id: "u", org_id: "org", chart_id: "c", kind: "unit", role: "HR", parent_id: null },
  ],
  org_teams: [
    {
      id: "t",
      org_id: "org",
      name: "Data",
      description: null,
      org_team_members: [{ user_id: "ann" }, { user_id: "bo" }],
    },
  ],
  organization_members: [member("ann", "admin"), member("bo"), member("cy")],
  profiles: [
    { id: "ann", full_name: "Ann  Boss", email: "ann@example.org" },
    { id: "bo", full_name: "Bo Berg", email: "bo@example.org" },
    { id: "cy", full_name: "Cy Dahl", email: "cy@example.org" },
  ],
  person_supervisors: [
    { org_id: "org", person_id: "bo", supervisor_id: "ann", from_chart: true },
    { org_id: "org", person_id: "cy", supervisor_id: "bo", from_chart: true },
  ],
  org_member_salary_history: [
    pay("1", "bo", 3000, "2026-01-01"),
    pay("2", "bo", 3300, "2026-06-01"),
    pay("3", "cy", 4000, "2026-01-01"),
  ],
  member_skills_visible: [
    { org_id: "org", user_id: "bo", skill: "SQL", level: 2, position: 1 },
    { org_id: "org", user_id: "cy", skill: "SQL", level: 4, position: 1 },
  ],
  absences_visible: [
    {
      id: "a",
      org_id: "org",
      person_id: "bo",
      kind: "sick",
      start_date: "2026-12-07",
      end_date: "2026-12-08",
      note: "Flu",
    },
  ],
  assessment_packages: [
    { id: "p", org_id: "org", requisition_id: null, name: "Pack", tests: [], deadline: null },
  ],
  assessment_invites: [
    { id: "i", package_id: "p", name: "Tess Taker", email: null, token: "secret-token" },
  ],
};

function tools(userId = "ann", superuser = true) {
  const { client, written } = fakeDb(tables, superuser);
  const made = createOrgTools({
    db: client,
    orgId: "org",
    userId,
    today: "2026-12-07",
    surveys: {
      list: async () =>
        [
          ["draft", 0],
          ["answered", 2],
        ].map(([id, answers]) => ({
          id: String(id),
          title: String(id),
          kind: "survey",
          status: "open",
          description: null,
          roundCount: 1,
          latestResponses: Number(answers),
        })),
      results: async () => ({
        rounds: [{ id: "r", number: 1, opens_on: "2026-12-01", responses: 2 }],
        questions: [],
        people: [{ id: "me-0", label: "You", previous: null, latest: 4, delta: null }],
        measures: [{ name: "Wellbeing", statements: 1, means: [4.256], delta: null }],
        orgs: [],
        orgId: null,
      }),
    },
  });
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const run = async (name: keyof typeof made, input: object): Promise<any> =>
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (made[name] as any).execute(input, {});
  return { run, made, written };
}

test("people are found below a supervisor, all the way down", async () => {
  const out = await tools().run("list_people", { reports_to: "ann boss" });
  deepStrictEqual(
    out.people.map((p: Row) => p.name),
    ["Bo Berg", "Cy Dahl"],
  );
  deepStrictEqual(out.people[1].supervisors, ["Bo Berg"]);
});

test("salaries come with their change and ready sums", async () => {
  const out = await tools().run("salaries", {});
  deepStrictEqual(out.without_a_salary, ["Ann Boss"]);
  strictEqual(out.pay_by_currency[0].total_per_month, 7300);
  strictEqual(out.pay_by_currency[0].median_per_month, 3650);
  deepStrictEqual(
    out.salaries.map((s: Row) => s.name),
    ["Cy Dahl", "Bo Berg"],
  );
  deepStrictEqual((await tools().run("salaries", { group_by: "team" })).by_group, [
    {
      team: "Data",
      people: 2,
      with_a_salary: 1,
      pay: [{ currency: "EUR", per_month: 3300, per_year: 39600 }],
    },
  ]);
  deepStrictEqual(out.salaries[1].change_from_previous, { amount: 300, percent: 10 });
});

test("without wider rights, pay is given only for oneself and those below", async () => {
  const out = await tools("bo", false).run("salaries", {});
  strictEqual(out.not_visible_to_the_user, 1);
  ok(!JSON.stringify(out).includes("Ann Boss"));
});

test("skills are matched by level and listed best first", async () => {
  const { run } = tools();
  deepStrictEqual(
    (await run("people_skills", { skill: "sql" })).people.map((p: Row) => p.name),
    ["Cy Dahl", "Bo Berg"],
  );
  strictEqual((await run("people_skills", { skill: "sql", min_level: 3 })).total, 1);
  strictEqual((await run("skills_overview", {})).skills[0].average_level, 3);
});

test("a step that asks for no skills never counts as readiness", async () => {
  const { people, readiness_unknown } = await tools().run("career_progress", {});
  deepStrictEqual(
    people.map((p: Row) => p.name),
    ["Bo Berg"],
  );
  deepStrictEqual(people[0].compared_with[0].missing, ["SQL: needs Advanced, has Basic"]);
  strictEqual(readiness_unknown[0].name, "Ann Boss");
  strictEqual(readiness_unknown[0].why, "no skills have been set for Principal");
});

test("a unit without a head says so", async () => {
  strictEqual((await tools().run("org_chart", {})).units[0].head, "nobody");
});

test("an absence's note is given only when its person is asked for by name", async () => {
  const { run } = tools();
  const all = await run("absences", {});
  strictEqual(all.absences[0].working_days_in_period, 2);
  deepStrictEqual(all.people_away_today, ["Bo Berg"]);
  strictEqual(all.absences[0].note, undefined);
  strictEqual((await run("absences", { person: "Bo" })).absences[0].note, "Flu");
});

test("every look-up works without filters, writes nothing and gives no tokens", async () => {
  const { run, made, written } = tools();
  for (const name of Object.keys(made) as (keyof typeof made)[]) {
    const out = await run(name, {});
    strictEqual(out.error, undefined, name);
  }
  const tests = await run("aptitude_tests", { package: "pack" });
  strictEqual(tests.packages[0].people[0].name, "Tess Taker");
  ok(!JSON.stringify(tests).includes("secret-token"));
  deepStrictEqual(written, []);
});

test("without a title the latest answered survey gives its results, and no one's scores", async () => {
  const out = await tools().run("surveys", {});
  strictEqual(out.latest_answered_survey, "answered");
  deepStrictEqual(out.surveys[0].results.measured[0].average_by_round, [4.26]);
  strictEqual(out.surveys[1].results, undefined);
  ok(!JSON.stringify(out).includes("You"));
});

test("small helpers", () => {
  strictEqual(average([]), null);
  strictEqual(average([1, 2]), 1.5);
  strictEqual(median([5, 1, 3]), 3);
  deepStrictEqual(recordFields({ id: 1, person_id: "x", updated_at: "y", note: "n", kind: null }), {
    note: "n",
  });
});
