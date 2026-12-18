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
  type PackageTest,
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
      sb.from("assessment_packages").select("id, name, tests").in("id", packageIds),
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
      const by = r.deadline
        ? ` Please complete them by ${deadlineText(r.deadline, data.timeZone)}.`
        : "";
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

type TestStatus = "todo" | "started" | "done";

async function loadInvite(sb: Loose, token: string) {
  const { data: invite, error } = await sb
    .from("assessment_invites")
    .select("id, name, deadline, opened_at, completed_at, package_id, org_id")
    .eq("token", token)
    .maybeSingle();
  fail(error);
  if (!invite) return null;
  const [{ data: pkg }, { data: org }, { data: results }] = await Promise.all([
    sb
      .from("assessment_packages")
      .select("id, name, tests")
      .eq("id", invite.package_id)
      .maybeSingle(),
    sb.from("organizations").select("name").eq("id", invite.org_id).maybeSingle(),
    sb
      .from("assessment_results")
      .select("item_index, attempts, started_at, finished_at")
      .eq("invite_id", invite.id),
  ]);
  if (!pkg) return null;
  const tests = z.array(PackageTestSchema).parse(pkg.tests) as PackageTest[];
  const byIndex = new Map(((results ?? []) as Loose[]).map((r) => [r.item_index as number, r]));
  const expired = !!invite.deadline && new Date(invite.deadline).getTime() < Date.now();
  return { invite, pkg, orgName: String(org?.name ?? ""), tests, byIndex, expired };
}

/** What a personal link shows: the package's tests and how far the person has got. */
export const getAssessment = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ token: Token }).parse(d))
  .handler(async ({ data }) => {
    const sb = await admin();
    const ctx = await loadInvite(sb, data.token);
    if (!ctx) return { found: false as const };
    const { invite, pkg, orgName, tests, byIndex, expired } = ctx;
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
      deadline: (invite.deadline as string | null) ?? null,
      expired,
      completed: !!invite.completed_at,
      tests: tests.map((t, index) => {
        const r = byIndex.get(index);
        const status: TestStatus = r?.finished_at ? "done" : r ? "started" : "todo";
        return {
          index,
          test: t.test,
          name: TESTS[t.test].name,
          count: t.count,
          unit: TESTS[t.test].unit,
          minutes: t.minutes,
          antiCheat: t.integrity.enabled,
          camera: t.integrity.enabled && t.integrity.cameraMonitoring,
          microphone: t.integrity.enabled && !!t.integrity.microphoneMonitoring,
          status,
          attempts: (r?.attempts as number | undefined) ?? 0,
        };
      }),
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
    const r = ctx.byIndex.get(data.index);
    return {
      found: true as const,
      name: String(ctx.invite.name),
      orgName: ctx.orgName,
      packageName: String(ctx.pkg.name),
      deadline: (ctx.invite.deadline as string | null) ?? null,
      expired: ctx.expired,
      config,
      status: (r?.finished_at ? "done" : r ? "started" : "todo") as TestStatus,
      attempts: (r?.attempts as number | undefined) ?? 0,
    };
  });

/** Starts a test (again, after a reload: the report then says how many times). */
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
    const r = ctx.byIndex.get(data.index);
    if (r?.finished_at) throw new Error("You have already done this test.");
    if (r) {
      const { error } = await sb
        .from("assessment_results")
        .update({ attempts: (r.attempts as number) + 1, started_at: new Date().toISOString() })
        .eq("invite_id", ctx.invite.id)
        .eq("item_index", data.index)
        .is("finished_at", null);
      fail(error);
    } else {
      const { error } = await sb.from("assessment_results").insert({
        invite_id: ctx.invite.id,
        org_id: ctx.invite.org_id,
        item_index: data.index,
        test_key: config.test,
        config,
      });
      fail(error);
    }
    return { config };
  });

/** Saves a finished test's results; the last one finishes the whole package. */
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
    const o = data.outcome;
    if (o.score !== null && o.score > o.total) throw new Error("The results don't add up.");
    const { error } = await sb
      .from("assessment_results")
      .update({
        finished_at: new Date().toISOString(),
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
      .is("finished_at", null);
    fail(error);
    const done = ctx.tests.every((_, i) => i === data.index || !!ctx.byIndex.get(i)?.finished_at);
    if (done) {
      await sb
        .from("assessment_invites")
        .update({ completed_at: new Date().toISOString() })
        .eq("id", ctx.invite.id);
    }
    return { saved: true, alreadyDone: false, allDone: done };
  });
