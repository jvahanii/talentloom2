/* Server side of test packages (src/lib/assessments.ts). The people taking the
 * tests have no account, so everything they do goes through these functions,
 * which check their link's token and write with the service role. The app's own
 * reads and writes (packages, invites, results) go through row-level security. */
import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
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
  type Summary,
  type SummarySource,
  type TestKey,
} from "@/lib/assessments";

// The tables are newer than the generated types.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Loose = any;

const Token = z.string().regex(/^[0-9a-f]{64}$/);

/** The site's public address, for links in emails. */
function siteOrigin(): string {
  const request = getRequest();
  const origin = request.headers.get("origin");
  if (origin && /^https?:\/\//.test(origin)) return origin;
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (host) return `${request.headers.get("x-forwarded-proto") ?? "https"}://${host}`;
  return new URL(request.url).origin;
}

async function admin(): Promise<Loose> {
  const { supabaseAdmin } = await import("@/integrations/supabase/app-admin.server");
  return supabaseAdmin as Loose;
}

function fail(error: { message: string } | null | undefined) {
  if (error) throw new Error(error.message);
}

/** A date and time as people read it in an email, e.g. "Friday 9 January 2027, 16:00 (UTC)". */
function deadlineText(iso: string, timeZone: string | undefined): string {
  const zone = timeZone && /^[A-Za-z_]+\/[A-Za-z_/+-]+$|^UTC$/.test(timeZone) ? timeZone : "UTC";
  try {
    return `${new Intl.DateTimeFormat("en-GB", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      timeZone: zone,
    }).format(new Date(iso))} (${zone.replace(/_/g, " ")})`;
  } catch {
    return new Date(iso).toUTCString();
  }
}

/**
 * Emails people their personal link. Limited, by row-level security, to
 * invites of packages the caller manages; people who have finished get none.
 */
export const sendAssessmentEmails = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) =>
    z
      .object({
        inviteIds: z.array(z.string().uuid()).min(1).max(500),
        kind: z.enum(["invite", "reminder"]),
        timeZone: z.string().max(64).optional(),
        message: z.string().max(2000).optional(),
      })
      .parse(d),
  )
  .handler(async ({ data, context }) => {
    const sb = context.supabase as Loose;
    const { data: invites, error } = await sb
      .from("assessment_invites")
      .select("id, name, email, token, deadline, completed_at, package_id, org_id")
      .in("id", data.inviteIds);
    fail(error);
    const rows = (invites ?? []) as Loose[];
    if (!rows.length) throw new Error("No invites found");
    const packageIds = [...new Set(rows.map((r) => r.package_id as string))];
    const orgIds = [...new Set(rows.map((r) => r.org_id as string))];
    const [{ data: packages }, { data: orgs }, { data: me }] = await Promise.all([
      sb.from("assessment_packages").select("id, name, tests, deadline").in("id", packageIds),
      sb.from("organizations").select("id, name").in("id", orgIds),
      sb.from("profiles").select("full_name").eq("id", context.userId).maybeSingle(),
    ]);
    const pkgById = new Map(((packages ?? []) as Loose[]).map((p) => [p.id as string, p]));
    const orgById = new Map(((orgs ?? []) as Loose[]).map((o) => [o.id as string, o]));

    const pending = rows.filter((r) => !r.completed_at);
    const recipients = pending.filter((r) => (r.email as string | null)?.trim());
    const { escapeHtml, sendEmails } = await import("@/lib/email.server");
    const origin = siteOrigin();
    const sender = (me?.full_name as string | null)?.trim() || "";
    const note = data.message?.trim() ?? "";

    const emails = recipients.map((r) => {
      const pkg = pkgById.get(r.package_id);
      const orgName = String(orgById.get(r.org_id)?.name ?? "An organisation");
      const tests = ((pkg?.tests ?? []) as PackageTest[]).map((t) => TESTS[t.test]?.name ?? t.test);
      const link = `${origin}/a/${r.token}`;
      const hello = `Hi ${String(r.name).trim()},`;
      const due = effectiveDeadline(r, pkg);
      const by = due ? ` Please complete them by ${deadlineText(due, data.timeZone)}.` : "";
      const who = sender ? `${sender} from ${orgName}` : orgName;
      const lead =
        data.kind === "reminder"
          ? `A reminder: the tests ${orgName} sent you are still waiting.${by}`
          : `${who} invites you to take ${tests.length === 1 ? "a test" : `${tests.length} tests`}.${by}`;
      const list = tests.map((n) => `• ${n}`).join("\n");
      const privacy = "This link is personal to you, so please don't forward it.";
      const subject =
        data.kind === "reminder" ? `Reminder: your tests for ${orgName}` : `Tests from ${orgName}`;
      const text = [
        hello,
        "",
        lead,
        ...(note ? ["", note] : []),
        "",
        list,
        "",
        `Start here: ${link}`,
        "",
        privacy,
        "",
        "Sent with Talentloom",
      ].join("\n");
      const html = `<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.5;color:#2d2433;max-width:520px">
<p>${escapeHtml(hello)}</p>
<p>${escapeHtml(lead)}</p>
${note ? `<p style="color:#6b6072">${escapeHtml(note).replace(/\n/g, "<br>")}</p>` : ""}
<ul>${tests.map((n) => `<li>${escapeHtml(n)}</li>`).join("")}</ul>
<p style="margin:24px 0"><a href="${link}" style="background:#e86fa6;color:#ffffff;text-decoration:none;padding:12px 20px;border-radius:12px;font-weight:bold;display:inline-block">Open your tests</a></p>
<p style="font-size:13px;color:#6b6072">${escapeHtml(privacy)}<br>If the button doesn't work, open this link: <a href="${link}">${link}</a></p>
<p style="font-size:12px;color:#9a90a0">Sent with Talentloom</p>
</div>`;
      return { id: r.id as string, email: { to: String(r.email).trim(), subject, html, text } };
    });

    const result = await sendEmails(emails.map((e) => e.email));
    if (result.sent > 0 && result.failed === 0) {
      await sb
        .from("assessment_invites")
        .update({ emailed_at: new Date().toISOString() })
        .in(
          "id",
          emails.map((e) => e.id),
        );
    }
    return {
      sent: result.sent,
      failed: result.failed,
      error: result.error,
      noEmail: pending.length - recipients.length,
      finished: rows.length - pending.length,
    };
  });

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
    .select(
      "id, name, email, deadline, opened_at, completed_at, report_sent_at, package_id, org_id, created_by",
    )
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

/** Once every test is done or interrupted: the package is complete, and the report goes out. */
async function completeIfSettled(sb: Loose, ctx: InviteContext) {
  if (ctx.invite.completed_at) return;
  if (!allSettled(ctx.tests.map((_, i) => statusAt(ctx, i)))) return;
  const now = new Date().toISOString();
  const { data: claimed, error } = await sb
    .from("assessment_invites")
    .update({ completed_at: now })
    .eq("id", ctx.invite.id)
    .is("completed_at", null)
    .select("id");
  fail(error);
  ctx.invite.completed_at = now;
  if (!claimed?.length) return;
  // The results are saved whatever happens to the emails.
  try {
    await sendSummaryReports(sb, ctx);
  } catch (e) {
    console.error("Test package summary report:", (e as Error).message);
  }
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
      reportEmailed: !!invite.report_sent_at && !!(invite.email as string | null)?.trim(),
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
 * interrupted, and completes (and reports) those who have nothing left to do.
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

/* ---------- The summary report when all tests are done ---------- */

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

const VERDICT_COLOUR = { high: "#047857", medium: "#b45309", low: "#be123c" } as const;

/** The summary as an email's text and HTML table. */
function summaryBody(summary: Summary, esc: (v: string) => string): { text: string; html: string } {
  const text = summary.lines
    .map((l) => {
      const head = `• ${l.name}: ${l.result}${l.percent !== null ? ` (${l.percent} %)` : ""}`;
      const rest = [
        l.time ? `  Time: ${l.time}` : "",
        ...l.traits.map((t) => `  ${t.name}: ${t.score ?? "–"} / 100`),
        l.integrity
          ? `  Integrity: ${l.integrity.score}/100, ${l.integrity.verdictLabel}. ${l.integrity.summary}`
          : "",
      ].filter(Boolean);
      return [head, ...rest].join("\n");
    })
    .join("\n\n");
  const average =
    summary.averagePercent !== null
      ? `Average of the scored tests: ${summary.averagePercent} %`
      : "";
  const cell = "padding:8px 10px;border-bottom:1px solid #eee4ea;vertical-align:top";
  const rows = summary.lines
    .map((l) => {
      const traits = l.traits.length
        ? `<div style="margin-top:6px;font-size:13px;color:#6b6072">${l.traits
            .map((t) => `${esc(t.name)}: <b>${t.score ?? "–"}</b>/100`)
            .join("<br>")}</div>`
        : "";
      const integrity = l.integrity
        ? `<div style="margin-top:6px;font-size:13px"><span style="color:${
            VERDICT_COLOUR[l.integrity.verdict]
          };font-weight:bold">Integrity ${l.integrity.score}/100 · ${esc(
            l.integrity.verdictLabel,
          )}</span><br><span style="color:#6b6072">${esc(l.integrity.summary)}</span></div>`
        : "";
      return `<tr><td style="${cell}"><b>${esc(l.name)}</b>${traits}${integrity}</td><td style="${cell}">${esc(
        l.result,
      )}${l.percent !== null ? `<br><b style="font-size:17px">${l.percent} %</b>` : ""}</td><td style="${cell};white-space:nowrap;color:#6b6072">${esc(
        l.time,
      )}</td></tr>`;
    })
    .join("");
  const html = `<table style="border-collapse:collapse;width:100%;font-size:14px"><thead><tr style="text-align:left;color:#9a90a0;font-size:12px"><th style="padding:6px 10px">Test</th><th style="padding:6px 10px">Result</th><th style="padding:6px 10px">Time</th></tr></thead><tbody>${rows}</tbody></table>${
    average ? `<p style="margin-top:12px"><b>${esc(average)}</b></p>` : ""
  }`;
  return { text: average ? `${text}\n\n${average}` : text, html };
}

const EMAIL_SHELL = (inner: string) =>
  `<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.5;color:#2d2433;max-width:600px">${inner}<p style="font-size:12px;color:#9a90a0;margin-top:24px">Sent with Talentloom</p></div>`;

/**
 * Emails the summary report once a person has done all their tests: to them
 * (their scores and times) and to whoever invited them, or else the package's
 * maker, if still a member of the organisation (everything, with the integrity
 * verdicts and a link to the package). Sent once: report_sent_at is claimed
 * first, and cleared again if no email could be sent.
 */
async function sendSummaryReports(sb: Loose, ctx: InviteContext) {
  const { invite, pkg, orgName, tests } = ctx;
  const { data: claimed, error } = await sb
    .from("assessment_invites")
    .update({ report_sent_at: new Date().toISOString() })
    .eq("id", invite.id)
    .is("report_sent_at", null)
    .select("id");
  fail(error);
  if (!claimed?.length) return;

  const results = await loadResults(sb, invite.id as string);
  const { escapeHtml: esc, sendEmails } = await import("@/lib/email.server");
  const person = String(invite.name).trim();
  const org = orgName || "the organisation";
  const emails: { to: string; subject: string; html: string; text: string }[] = [];

  const personEmail = (invite.email as string | null)?.trim();
  if (personEmail) {
    const body = summaryBody(buildSummary(tests, results, false), esc);
    const lead = `You have taken all the tests of ${String(pkg.name)} for ${org}. Here is a summary of your results; ${org} has them too.`;
    emails.push({
      to: personEmail,
      subject: `Your test results for ${org}`,
      text: [`Hi ${person},`, "", lead, "", body.text, "", "Sent with Talentloom"].join("\n"),
      html: EMAIL_SHELL(`<p>Hi ${esc(person)},</p><p>${esc(lead)}</p>${body.html}`),
    });
  }

  const evaluator = await findEvaluator(sb, invite, pkg);
  if (evaluator) {
    const body = summaryBody(buildSummary(tests, results, true), esc);
    const link = `${siteOrigin()}/test-packages/${pkg.id}`;
    const lead = `${person} has taken all the tests of ${String(pkg.name)}.`;
    const hello = evaluator.name ? `Hi ${evaluator.name},` : "Hi,";
    emails.push({
      to: evaluator.email,
      subject: `Test results: ${person} (${String(pkg.name)})`,
      text: [
        hello,
        "",
        lead,
        "",
        body.text,
        "",
        `The full report: ${link}`,
        "",
        "Sent with Talentloom",
      ].join("\n"),
      html: EMAIL_SHELL(
        `<p>${esc(hello)}</p><p>${esc(lead)}</p>${body.html}<p style="margin:24px 0"><a href="${link}" style="background:#e86fa6;color:#ffffff;text-decoration:none;padding:12px 20px;border-radius:12px;font-weight:bold;display:inline-block">Open the full report</a></p><p style="font-size:13px;color:#6b6072">The full report has the score by level, the integrity findings and the number of starts.</p>`,
      ),
    });
  }

  const sent = emails.length ? await sendEmails(emails) : { sent: 0, failed: 0, error: null };
  if (!sent.sent) {
    await sb.from("assessment_invites").update({ report_sent_at: null }).eq("id", invite.id);
    if (sent.error) throw new Error(sent.error);
  }
}

/** Who gets the evaluator's report: whoever invited the person, else the package's maker. */
async function findEvaluator(
  sb: Loose,
  invite: Loose,
  pkg: Loose,
): Promise<{ name: string; email: string } | null> {
  for (const id of [invite.created_by, pkg.created_by] as (string | null)[]) {
    if (!id) continue;
    const [{ data: profile }, { data: member }] = await Promise.all([
      sb.from("profiles").select("full_name, email, verified_email").eq("id", id).maybeSingle(),
      sb
        .from("organization_members")
        .select("id")
        .eq("org_id", invite.org_id)
        .eq("user_id", id)
        .maybeSingle(),
    ]);
    const email = ((profile?.verified_email ?? profile?.email) as string | null)?.trim();
    if (member && email) {
      return { name: String(profile?.full_name ?? "").trim(), email };
    }
  }
  return null;
}
