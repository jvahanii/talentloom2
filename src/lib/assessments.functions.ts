/* Server side of test packages (src/lib/assessments.ts). The people taking the
 * tests have no account, so everything they do goes through these functions,
 * which check their link's token and write with the service role. The app's own
 * reads and writes (packages, invites, results) go through row-level security. */
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/app-auth-middleware";
import {
  PackageTestSchema,
  TESTS,
  TestOutcomeSchema,
  allSettled,
  buildSummary,
  effectiveDeadline,
  staleBefore,
  testStatus,
  type PackageTest,
  type SummarySource,
  type TestKey,
} from "@/lib/assessments";

// The tables are newer than the generated types.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Loose = any;

const Token = z.string().regex(/^[0-9a-f]{64}$/);

async function admin(): Promise<Loose> {
  const { supabaseAdmin } = await import("@/integrations/supabase/app-admin.server");
  return supabaseAdmin as Loose;
}

function fail(error: { message: string } | null | undefined) {
  if (error) throw new Error(error.message);
}

/* ---------- For the person taking the tests ---------- */

/*
 * Each test is taken once, in one go. Starting it makes its result row; while
 * its page is open the page pings (last_seen_at), and a test that has gone
 * quiet, or whose page was left, is interrupted: it can't be started again or
 * finished. Only one test runs at a time. When every test is done or
 * interrupted, the package is complete and the summary report goes out.
 */

type ResultRow = {
  item_index: number;
  attempts: number;
  started_at: string;
  finished_at: string | null;
  interrupted_at: string | null;
  last_seen_at: string | null;
};

async function loadInvite(sb: Loose, token: string) {
  const { data: invite, error } = await sb
    .from("assessment_invites")
    .select("id, name, email, deadline, opened_at, completed_at, package_id, org_id, created_by")
    .eq("token", token)
    .maybeSingle();
  fail(error);
  if (!invite) return null;
  const [{ data: pkg }, { data: org }, { data: results }] = await Promise.all([
    sb
      .from("assessment_packages")
      .select("id, name, tests, deadline, created_by")
      .eq("id", invite.package_id)
      .maybeSingle(),
    sb.from("organizations").select("name").eq("id", invite.org_id).maybeSingle(),
    sb
      .from("assessment_results")
      .select("item_index, attempts, started_at, finished_at, interrupted_at, last_seen_at")
      .eq("invite_id", invite.id),
  ]);
  if (!pkg) return null;
  const tests = z.array(PackageTestSchema).parse(pkg.tests) as PackageTest[];
  const byIndex = new Map(((results ?? []) as ResultRow[]).map((r) => [r.item_index, r]));
  const deadline = effectiveDeadline(invite, pkg);
  const expired = !!deadline && new Date(deadline).getTime() < Date.now();
  return { invite, pkg, orgName: String(org?.name ?? ""), tests, byIndex, deadline, expired };
}

type InviteContext = NonNullable<Awaited<ReturnType<typeof loadInvite>>>;

const statusAt = (ctx: InviteContext, index: number) => testStatus(ctx.byIndex.get(index));

/** The test now running, other than `except`, if any. */
const runningIndex = (ctx: InviteContext, except?: number) =>
  ctx.tests.findIndex((_, i) => i !== except && statusAt(ctx, i) === "running");

/**
 * Marks tests that were left as interrupted (all but `keep`, whose own page
 * is asking), and completes the package once every test is behind the person.
 */
async function settle(sb: Loose, ctx: InviteContext, keep?: number) {
  const left = ctx.tests
    .map((_, i) => i)
    .filter((i) => i !== keep && statusAt(ctx, i) === "interrupted")
    .filter((i) => !ctx.byIndex.get(i)!.interrupted_at);
  if (left.length) {
    const cut = staleBefore();
    const now = new Date().toISOString();
    const { data, error } = await sb
      .from("assessment_results")
      .update({ interrupted_at: now })
      .eq("invite_id", ctx.invite.id)
      .in("item_index", left)
      .is("finished_at", null)
      .is("interrupted_at", null)
      // Checked again in the database, so a ping that just came in wins.
      .or(`last_seen_at.lt."${cut}",and(last_seen_at.is.null,started_at.lt."${cut}")`)
      .select("item_index");
    fail(error);
    for (const row of (data ?? []) as { item_index: number }[]) {
      const r = ctx.byIndex.get(row.item_index);
      if (r) r.interrupted_at = now;
    }
  }
  await completeIfSettled(sb, ctx);
}

/** Once every test is done or interrupted: the package is complete. */
async function completeIfSettled(sb: Loose, ctx: InviteContext) {
  if (ctx.invite.completed_at) return;
  if (!allSettled(ctx.tests.map((_, i) => statusAt(ctx, i)))) return;
  const now = new Date().toISOString();
  const { error } = await sb
    .from("assessment_invites")
    .update({ completed_at: now })
    .eq("id", ctx.invite.id)
    .is("completed_at", null);
  fail(error);
  ctx.invite.completed_at = now;
}

/** What a personal link shows: the package's tests and how far the person has got. */
export const getAssessment = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ token: Token }).parse(d))
  .handler(async ({ data }) => {
    const sb = await admin();
    const ctx = await loadInvite(sb, data.token);
    if (!ctx) return { found: false as const };
    await settle(sb, ctx);
    const { invite, pkg, orgName, tests, deadline, expired } = ctx;
    if (!invite.opened_at) {
      await sb
        .from("assessment_invites")
        .update({ opened_at: new Date().toISOString() })
        .eq("id", invite.id);
    }
    return {
      found: true as const,
      name: String(invite.name),
      orgName,
      packageName: String(pkg.name),
      deadline,
      expired,
      completed: !!invite.completed_at,
      // The person's own summary once all is done (scores and times, no integrity verdicts).
      summary: invite.completed_at
        ? buildSummary(tests, await loadResults(sb, invite.id as string), false)
        : null,
      tests: tests.map((t, index) => ({
        index,
        test: t.test,
        name: TESTS[t.test].name,
        count: t.count,
        unit: TESTS[t.test].unit,
        minutes: t.minutes,
        antiCheat: t.integrity.enabled,
        camera: t.integrity.enabled && t.integrity.cameraMonitoring,
        microphone: t.integrity.enabled && !!t.integrity.microphoneMonitoring,
        status: statusAt(ctx, index),
      })),
    };
  });

/** A test of a package, as its page needs it before starting. */
export const getAssessmentTest = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ token: Token, index: z.number().int().min(0) }).parse(d))
  .handler(async ({ data }) => {
    const sb = await admin();
    const ctx = await loadInvite(sb, data.token);
    if (!ctx) return { found: false as const };
    const config = ctx.tests[data.index];
    if (!config) return { found: false as const };
    // This test's own page decides whether a running test here was reloaded.
    await settle(sb, ctx, data.index);
    return {
      found: true as const,
      name: String(ctx.invite.name),
      orgName: ctx.orgName,
      packageName: String(ctx.pkg.name),
      deadline: ctx.deadline,
      expired: ctx.expired,
      config,
      status: statusAt(ctx, data.index),
      /** Another test is running: it must be finished first. */
      otherRunning: runningIndex(ctx, data.index) >= 0,
    };
  });

/** Starts a test: once only, and not while another is running. */
export const startAssessmentTest = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z.object({ token: Token, index: z.number().int().min(0), test: z.string() }).parse(d),
  )
  .handler(async ({ data }) => {
    const sb = await admin();
    const ctx = await loadInvite(sb, data.token);
    if (!ctx) throw new Error("This link doesn't work.");
    const config = ctx.tests[data.index];
    if (!config || config.test !== (data.test as TestKey))
      throw new Error("This test isn't in the package.");
    if (ctx.expired) throw new Error("The deadline for these tests has passed.");
    await settle(sb, ctx);
    const status = statusAt(ctx, data.index);
    if (status === "done") throw new Error("You have already done this test.");
    if (status !== "todo")
      throw new Error("You have started this test already, and each test can be taken only once.");
    if (runningIndex(ctx) >= 0)
      throw new Error("Finish the test you have started before starting another.");
    const now = new Date().toISOString();
    const { error } = await sb.from("assessment_results").insert({
      invite_id: ctx.invite.id,
      org_id: ctx.invite.org_id,
      item_index: data.index,
      test_key: config.test,
      config,
      started_at: now,
      last_seen_at: now,
    });
    // Two starts at once: the second finds the row made by the first.
    if (error?.code === "23505")
      throw new Error("You have started this test already, and each test can be taken only once.");
    fail(error);
    return { config };
  });

const RunInput = z.object({ token: Token, index: z.number().int().min(0) });

async function inviteIdOf(sb: Loose, token: string): Promise<string | null> {
  const { data, error } = await sb
    .from("assessment_invites")
    .select("id")
    .eq("token", token)
    .maybeSingle();
  fail(error);
  return (data?.id as string | undefined) ?? null;
}

/** A running test's page says it is still open; false if the test is no longer running. */
export const pingAssessmentTest = createServerFn({ method: "POST" })
  .inputValidator((d) => RunInput.parse(d))
  .handler(async ({ data }) => {
    const sb = await admin();
    const inviteId = await inviteIdOf(sb, data.token);
    if (!inviteId) return { running: false };
    const { data: rows, error } = await sb
      .from("assessment_results")
      .update({ last_seen_at: new Date().toISOString() })
      .eq("invite_id", inviteId)
      .eq("item_index", data.index)
      .is("finished_at", null)
      .is("interrupted_at", null)
      .select("item_index");
    fail(error);
    return { running: !!rows?.length };
  });

/** The person left a running test (or reloaded its page): it ends here, unfinished. */
export const interruptAssessmentTest = createServerFn({ method: "POST" })
  .inputValidator((d) => RunInput.parse(d))
  .handler(async ({ data }) => {
    const sb = await admin();
    const ctx = await loadInvite(sb, data.token);
    if (!ctx) return { interrupted: false };
    const r = ctx.byIndex.get(data.index);
    if (!r || r.finished_at || r.interrupted_at) return { interrupted: !!r?.interrupted_at };
    const now = new Date().toISOString();
    const { error } = await sb
      .from("assessment_results")
      .update({ interrupted_at: now })
      .eq("invite_id", ctx.invite.id)
      .eq("item_index", data.index)
      .is("finished_at", null)
      .is("interrupted_at", null);
    fail(error);
    r.interrupted_at = now;
    await settle(sb, ctx);
    return { interrupted: true };
  });

/** Saves a finished test's results; the last one completes the whole package. */
export const finishAssessmentTest = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z.object({ token: Token, index: z.number().int().min(0), outcome: TestOutcomeSchema }).parse(d),
  )
  .handler(async ({ data }) => {
    const sb = await admin();
    const ctx = await loadInvite(sb, data.token);
    if (!ctx) throw new Error("This link doesn't work.");
    const r = ctx.byIndex.get(data.index);
    if (!r) throw new Error("This test wasn't started.");
    if (r.finished_at) return { saved: false, alreadyDone: true };
    if (r.interrupted_at)
      throw new Error("This test was interrupted before it was finished, so it can't be saved.");
    const o = data.outcome;
    if (o.score !== null && o.score > o.total) throw new Error("The results don't add up.");
    const now = new Date().toISOString();
    const { data: saved, error } = await sb
      .from("assessment_results")
      .update({
        finished_at: now,
        last_seen_at: now,
        score: o.score,
        total: o.total,
        answered: Math.min(o.answered, o.total),
        used_ms: Math.round(o.usedMs),
        out_of_time: o.outOfTime,
        details: o.details,
        integrity: o.integrity,
      })
      .eq("invite_id", ctx.invite.id)
      .eq("item_index", data.index)
      .is("finished_at", null)
      .is("interrupted_at", null)
      .select("item_index");
    fail(error);
    if (!saved?.length)
      throw new Error("This test was interrupted before it was finished, so it can't be saved.");
    r.finished_at = now;
    await settle(sb, ctx, data.index);
    return { saved: true, alreadyDone: false, allDone: !!ctx.invite.completed_at };
  });

/**
 * For the people managing a package: marks the tests people left as
 * interrupted, and completes those who have nothing left to do.
 * A person who closed their last test and never came back is completed here.
 */
export const settleAssessmentPackage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ packageId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    // Row-level security: only invites of a package the caller manages.
    const { data: invites, error } = await (context.supabase as Loose)
      .from("assessment_invites")
      .select("token")
      .eq("package_id", data.packageId)
      .is("completed_at", null)
      .limit(500);
    fail(error);
    const sb = await admin();
    let completed = 0;
    for (const { token } of (invites ?? []) as { token: string }[]) {
      const ctx = await loadInvite(sb, token);
      if (!ctx) continue;
      const before = ctx.tests.map((_, i) => statusAt(ctx, i));
      if (!before.includes("interrupted")) continue;
      await settle(sb, ctx);
      if (ctx.invite.completed_at) completed++;
    }
    return { completed };
  });

/* ---------- The person's summary when all tests are done ---------- */

async function loadResults(sb: Loose, inviteId: string): Promise<SummarySource[]> {
  const { data, error } = await sb
    .from("assessment_results")
    .select(
      "item_index, finished_at, interrupted_at, score, total, answered, used_ms, out_of_time, details, integrity",
    )
    .eq("invite_id", inviteId);
  fail(error);
  return (data ?? []) as SummarySource[];
}
