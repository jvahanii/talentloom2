import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/app-auth-middleware";
import { z } from "zod";
import {
  MAX_SKILLS,
  MAX_SKILL_LENGTH,
  MAX_SKILL_LEVELS,
  writeSkills,
  type Skill,
} from "@/lib/skills";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Loose = any;

/** The organisation skills are stored on: the root of its skill space (itself unless connected). */
export async function spaceRoot(admin: Loose, orgId: string): Promise<string> {
  const { data, error } = await admin.rpc("skill_space_of", { _org: orgId });
  if (error) throw new Error(error.message);
  return (data as string | null) ?? orgId;
}

/**
 * The caller's role in the organisation, as the database decides it (a
 * superuser counts as an Admin). These functions write with the service role,
 * past row-level security, so each checks the caller's role itself.
 */
async function roleIn(sb: Loose, orgId: string, userId: string): Promise<string | null> {
  const { data, error } = await sb.rpc("org_role_of", { _org: orgId, _user: userId });
  if (error) throw new Error(error.message);
  return (data as string | null) ?? null;
}

async function requireAdmin(sb: Loose, orgId: string, userId: string) {
  if ((await roleIn(sb, orgId, userId)) !== "admin")
    throw new Error("Only an Admin of this organisation can do this");
}

/** Yourself, an Admin, or a supervisor for someone in their reporting line. */
async function requireSelfOrSupervisor(sb: Loose, orgId: string, userId: string, personId: string) {
  if (userId === personId) {
    if (!(await roleIn(sb, orgId, userId)))
      throw new Error("You aren't a member of this organisation");
    return;
  }
  const { data, error } = await sb.rpc("can_manage_person", {
    _org: orgId,
    _me: userId,
    _person: personId,
  });
  if (error) throw new Error(error.message);
  if (data !== true)
    throw new Error("Only an Admin, or this person's supervisor, can change their details");
}

/**
 * Adds a person to the organisation by email, with a role (User unless
 * chosen otherwise). Admins only. If the email already has a Talentloom account
 * they join straight away; otherwise an invite is created and its id returned so
 * the caller can email it.
 */
export const addPersonToOrg = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { orgId: string; email: string; role?: "admin" | "employee" }) =>
    z
      .object({
        orgId: z.string().uuid(),
        email: z.string().trim().toLowerCase().email().max(255),
        role: z.enum(["admin", "employee"]).default("employee"),
      })
      .parse(d),
  )
  .handler(async ({ data, context }) => {
    const sb = context.supabase as Loose;
    await requireAdmin(sb, data.orgId, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/app-admin.server");
    const admin = supabaseAdmin as Loose;
    // The Admin title goes only with the Admin role; the others have no title.
    let titleId: string | null = null;
    if (data.role === "admin") {
      const { data: title, error: titleError } = await admin
        .from("organization_titles")
        .select("id")
        .eq("org_id", data.orgId)
        .eq("name", "Admin")
        .maybeSingle();
      if (titleError) throw new Error(titleError.message);
      titleId = (title?.id as string | undefined) ?? null;
    }
    const { data: matches, error: findError } = await admin
      .from("profiles")
      .select("id, full_name, email, clerk_user_id")
      // Only an account that proved it holds this address; otherwise invite it.
      .ilike("verified_email", data.email)
      .not("clerk_user_id", "is", null)
      .limit(1);
    if (findError) throw new Error(findError.message);
    const person = (matches ?? [])[0] as Loose | undefined;

    if (!person) {
      // No account yet: invite them (as the caller, so the usual invite rules apply).
      const { data: invite, error: inviteError } = await sb
        .from("organization_invites")
        .insert({
          org_id: data.orgId,
          email: data.email,
          title_id: titleId,
          role: data.role,
          invited_by: context.userId,
        })
        .select("id")
        .single();
      if (inviteError) throw new Error(inviteError.message);
      return { status: "invited" as const, inviteId: invite.id as string, email: data.email };
    }

    const { data: existing } = await admin
      .from("organization_members")
      .select("id")
      .eq("org_id", data.orgId)
      .eq("user_id", person.id)
      .maybeSingle();
    if (existing)
      return {
        status: "already" as const,
        name: (person.full_name as string | null) ?? data.email,
      };

    const { error: insertError } = await admin.from("organization_members").insert({
      org_id: data.orgId,
      user_id: person.id,
      title_id: titleId,
      role: data.role,
    });
    if (insertError) throw new Error(insertError.message);
    return { status: "added" as const, name: (person.full_name as string | null) ?? data.email };
  });

/** Changes a member's full name: their own, or anyone's for an Admin. */
export const updatePersonName = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { orgId: string; userId: string; fullName: string }) =>
    z
      .object({
        orgId: z.string().uuid(),
        userId: z.string().uuid(),
        fullName: z.string().trim().min(1).max(200),
      })
      .parse(d),
  )
  .handler(async ({ data, context }) => {
    if (data.userId !== context.userId)
      await requireAdmin(context.supabase as Loose, data.orgId, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/app-admin.server");
    const admin = supabaseAdmin as Loose;
    const { data: member } = await admin
      .from("organization_members")
      .select("id")
      .eq("org_id", data.orgId)
      .eq("user_id", data.userId)
      .maybeSingle();
    if (!member) throw new Error("That person isn't a member of this organisation");
    const { error } = await admin
      .from("profiles")
      .update({ full_name: data.fullName })
      .eq("id", data.userId);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

/**
 * Replaces a member's skills and levels: your own, or as an Admin or their
 * supervisor. Levels are set only by an Admin or the person's supervisor: on
 * your own list you add and remove skills, and their levels stay as they are.
 */
export const updatePersonSkills = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { orgId: string; userId: string; skills: Skill[] }) =>
    z
      .object({
        orgId: z.string().uuid(),
        userId: z.string().uuid(),
        skills: z
          .array(
            z.object({
              name: z.string().trim().min(1).max(MAX_SKILL_LENGTH),
              level: z.number().int().min(1).max(MAX_SKILL_LEVELS).nullable(),
            }),
          )
          .max(MAX_SKILLS),
      })
      .parse(d),
  )
  .handler(async ({ data, context }) => {
    await requireSelfOrSupervisor(
      context.supabase as Loose,
      data.orgId,
      context.userId,
      data.userId,
    );
    const { supabaseAdmin } = await import("@/integrations/supabase/app-admin.server");
    const admin = supabaseAdmin as Loose;
    const { data: member } = await admin
      .from("organization_members")
      .select("id")
      .eq("org_id", data.orgId)
      .eq("user_id", data.userId)
      .maybeSingle();
    if (!member) throw new Error("That person isn't a member of this organisation");
    // This organisation's skill space only (shared by connected organisations);
    // the person's other organisations keep theirs.
    const root = await spaceRoot(admin, data.orgId);
    // Only what changed is written, so the history records real changes:
    // removed skills, new ones, and changed levels or order.
    const { data: currentRows, error: cError } = await admin
      .from("org_member_skills")
      .select("skill, level, position")
      .eq("org_id", root)
      .eq("user_id", data.userId);
    if (cError) throw new Error(cError.message);
    const current = new Map(
      ((currentRows ?? []) as { skill: string; level: number | null; position: number }[]).map(
        (r) => [r.skill.toLowerCase(), r],
      ),
    );
    const rows = writeSkills(data.skills);
    const { data: mayLevel, error: lError } = await (context.supabase as Loose).rpc(
      "can_manage_person",
      { _org: data.orgId, _me: context.userId, _person: data.userId },
    );
    if (lError) throw new Error(lError.message);
    if (mayLevel !== true)
      for (const r of rows) {
        const was = current.get(r.skill.toLowerCase());
        if ((r.level ?? null) !== (was?.level ?? null))
          throw new Error("Only an Admin or your supervisor can set skill levels");
      }
    const wanted = new Set(rows.map((r) => r.skill.toLowerCase()));
    const gone = [...current.values()].filter((r) => !wanted.has(r.skill.toLowerCase()));
    if (gone.length) {
      const { error } = await admin
        .from("org_member_skills")
        .delete()
        .eq("org_id", root)
        .eq("user_id", data.userId)
        .in(
          "skill",
          gone.map((r) => r.skill),
        );
      if (error) throw new Error(error.message);
    }
    for (const r of rows) {
      const was = current.get(r.skill.toLowerCase());
      if (!was) {
        const { error } = await admin
          .from("org_member_skills")
          .insert({ ...r, org_id: root, user_id: data.userId });
        if (error) throw new Error(error.message);
      } else if (was.level !== r.level || was.position !== r.position || was.skill !== r.skill) {
        const { error } = await admin
          .from("org_member_skills")
          .update({
            skill: r.skill,
            level: r.level,
            position: r.position,
            updated_at: new Date().toISOString(),
          })
          .eq("org_id", root)
          .eq("user_id", data.userId)
          .eq("skill", was.skill);
        if (error) throw new Error(error.message);
      }
    }
    return { ok: true };
  });

/**
 * Merges skills that mean the same into one name for everyone in the
 * organisation. Each person keeps the skill once, in the place of the first
 * variant they had, at the highest level any variant had. The organisation's
 * learning groups and skill list follow the kept name; someone who ends up in
 * two learning groups stays in the first. Organisations connected to this one
 * share its skills, so its people's skills change there too; others aren't
 * touched. Admins only.
 */
export const mergeSkills = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { orgId: string; variants: string[]; into: string }) =>
    z
      .object({
        orgId: z.string().uuid(),
        variants: z.array(z.string().trim().min(1).max(MAX_SKILL_LENGTH)).min(2).max(20),
        into: z.string().trim().min(1).max(MAX_SKILL_LENGTH),
      })
      .parse(d),
  )
  .handler(async ({ data, context }) => {
    await requireAdmin(context.supabase as Loose, data.orgId, context.userId);
    const variants = new Set([...data.variants, data.into].map((v) => v.toLowerCase()));
    const { supabaseAdmin } = await import("@/integrations/supabase/app-admin.server");
    const admin = supabaseAdmin as Loose;

    const root = await spaceRoot(admin, data.orgId);
    // Only this organisation's people: connected organisations' other people aren't ours to change.
    const { data: memberRows, error: mError } = await admin
      .from("organization_members")
      .select("user_id")
      .eq("org_id", data.orgId);
    if (mError) throw new Error(mError.message);
    const ours = new Set(((memberRows ?? []) as { user_id: string }[]).map((m) => m.user_id));
    const { data: rowsData, error: rError } = await admin
      .from("org_member_skills")
      .select("user_id, skill, level, position")
      .eq("org_id", root);
    if (rError) throw new Error(rError.message);
    const byUser = new Map<string, { skill: string; level: number | null; position: number }[]>();
    for (const r of (rowsData ?? []) as {
      user_id: string;
      skill: string;
      level: number | null;
      position: number;
    }[]) {
      if (ours.has(r.user_id) && variants.has(r.skill.toLowerCase())) {
        byUser.set(r.user_id, [...(byUser.get(r.user_id) ?? []), r]);
      }
    }

    let people = 0;
    for (const [userId, hits] of byUser) {
      if (hits.length === 1 && hits[0].skill === data.into) continue;
      const levels = hits.map((h) => h.level).filter((l): l is number => l !== null);
      const { error: dError } = await admin
        .from("org_member_skills")
        .delete()
        .eq("org_id", root)
        .eq("user_id", userId)
        .in(
          "skill",
          hits.map((h) => h.skill),
        );
      if (dError) throw new Error(dError.message);
      // Deleting the variants just recorded them as removed; merging isn't a
      // removal, so those records go.
      const { error: rmError } = await admin
        .from("org_member_skill_history")
        .delete()
        .eq("org_id", root)
        .eq("user_id", userId)
        .eq("removed", true)
        .in(
          "skill",
          hits.map((h) => h.skill),
        );
      if (rmError) throw new Error(rmError.message);
      // The history follows the kept name, before the merged row is written.
      const { error: hError } = await admin
        .from("org_member_skill_history")
        .update({ skill: data.into })
        .eq("org_id", root)
        .eq("user_id", userId)
        .in(
          "skill",
          hits.map((h) => h.skill),
        );
      if (hError) throw new Error(hError.message);
      const { error: iError } = await admin.from("org_member_skills").insert({
        org_id: root,
        user_id: userId,
        skill: data.into,
        level: levels.length ? Math.max(...levels) : null,
        position: Math.min(...hits.map((h) => h.position)),
      });
      if (iError) throw new Error(iError.message);
      people += 1;
    }

    // The organisation's own skill list: the variants become the kept name, once,
    // strategic if any of them was.
    const { data: listed, error: lError } = await admin
      .from("org_skills")
      .select("id, name, strategic")
      .eq("org_id", root);
    if (lError) throw new Error(lError.message);
    const listedVariants = (
      (listed ?? []) as { id: string; name: string; strategic: boolean }[]
    ).filter((s) => variants.has(s.name.toLowerCase()));
    if (listedVariants.length) {
      const { error: dError } = await admin
        .from("org_skills")
        .delete()
        .in(
          "id",
          listedVariants.map((s) => s.id),
        );
      if (dError) throw new Error(dError.message);
      const { error: iError } = await admin.from("org_skills").insert({
        org_id: root,
        name: data.into,
        created_by: context.userId,
        strategic: listedVariants.some((s) => s.strategic),
      });
      if (iError && iError.code !== "23505") throw new Error(iError.message);
    }

    // Learning groups: rename to the kept skill, then keep each person in one group per skill.
    const { data: groups, error: gError } = await admin
      .from("learning_groups")
      .select("id, topic, created_at, learning_group_members(user_id)")
      .eq("org_id", data.orgId)
      .order("created_at", { ascending: true });
    if (gError) throw new Error(gError.message);
    const affected = (
      (groups ?? []) as {
        id: string;
        topic: string | null;
        learning_group_members: { user_id: string }[];
      }[]
    ).filter((g) => variants.has((g.topic ?? "").toLowerCase()));
    const seen = new Set<string>();
    for (const g of affected) {
      const stay = g.learning_group_members.map((m) => m.user_id).filter((u) => !seen.has(u));
      if (stay.length < 2) {
        const { error } = await admin.from("learning_groups").delete().eq("id", g.id);
        if (error) throw new Error(error.message);
        continue;
      }
      const leave = g.learning_group_members.map((m) => m.user_id).filter((u) => seen.has(u));
      if (leave.length) {
        const { error } = await admin
          .from("learning_group_members")
          .delete()
          .eq("group_id", g.id)
          .in("user_id", leave);
        if (error) throw new Error(error.message);
      }
      if (g.topic !== data.into) {
        const { error } = await admin
          .from("learning_groups")
          .update({ topic: data.into })
          .eq("id", g.id);
        if (error) throw new Error(error.message);
      }
      stay.forEach((u) => seen.add(u));
    }

    return { people };
  });
