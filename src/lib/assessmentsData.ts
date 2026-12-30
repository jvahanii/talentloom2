/* The app's reads and writes of test packages (src/lib/assessments.ts), through
 * row-level security: Admins, whoever made a package, and for a package for a
 * position everyone who sees that position. */
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/app-client";
import type { PackageTest, StoredIntegrity, TestKey } from "@/lib/assessments";

// The tables are newer than the generated types.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const db = supabase as any;

export interface TestPackage {
  id: string;
  org_id: string;
  requisition_id: string | null;
  name: string;
  tests: PackageTest[];
  /** When the tests must be done by; a person's own deadline overrides it. */
  deadline: string | null;
  created_by: string | null;
  created_at: string;
}

export interface PackageInvite {
  id: string;
  package_id: string;
  candidate_id: string | null;
  name: string;
  email: string | null;
  token: string;
  /** This person's own deadline, or null to follow the package's. */
  deadline: string | null;
  emailed_at: string | null;
  opened_at: string | null;
  completed_at: string | null;
  report_sent_at: string | null;
  created_at: string;
}

export interface PackageResult {
  id: string;
  invite_id: string;
  item_index: number;
  test_key: TestKey;
  config: PackageTest;
  attempts: number;
  started_at: string;
  finished_at: string | null;
  /** Left before the end: the test can't be continued or taken again. */
  interrupted_at: string | null;
  /** The test's page last said it was open. */
  last_seen_at: string | null;
  score: number | null;
  total: number | null;
  answered: number | null;
  used_ms: number | null;
  out_of_time: boolean | null;
  details: Record<string, unknown> | null;
  integrity: StoredIntegrity | null;
}

export const packagesKey = (orgId: string | null) => ["test-packages", orgId] as const;
export const packageKey = (id: string) => ["test-package", id] as const;

function fail(error: { message: string } | null) {
  if (error) throw new Error(error.message);
}

export async function fetchPackages(orgId: string, client = db) {
  const { data, error } = await client
    .from("assessment_packages")
    .select("id, org_id, requisition_id, name, tests, deadline, created_by, created_at")
    .eq("org_id", orgId)
    .order("created_at", { ascending: false });
  fail(error);
  const packages = (data ?? []) as TestPackage[];
  const ids = packages.map((p) => p.id);
  const counts: Record<string, { invited: number; done: number }> = {};
  if (ids.length) {
    const { data: inv, error: invError } = await client
      .from("assessment_invites")
      .select("package_id, completed_at")
      .in("package_id", ids);
    fail(invError);
    for (const i of (inv ?? []) as { package_id: string; completed_at: string | null }[]) {
      const c = (counts[i.package_id] ??= { invited: 0, done: 0 });
      c.invited += 1;
      if (i.completed_at) c.done += 1;
    }
  }
  return packages.map((p) => ({ ...p, counts: counts[p.id] ?? { invited: 0, done: 0 } }));
}

export async function fetchPackage(id: string, client = db) {
  const [{ data: pkg, error }, { data: invites, error: invError }] = await Promise.all([
    client
      .from("assessment_packages")
      .select("id, org_id, requisition_id, name, tests, deadline, created_by, created_at")
      .eq("id", id)
      .maybeSingle(),
    client
      .from("assessment_invites")
      .select(
        "id, package_id, candidate_id, name, email, token, deadline, emailed_at, opened_at, completed_at, report_sent_at, created_at",
      )
      .eq("package_id", id)
      .order("created_at", { ascending: true }),
  ]);
  fail(error);
  fail(invError);
  const inviteRows = (invites ?? []) as PackageInvite[];
  let results: PackageResult[] = [];
  if (inviteRows.length) {
    const { data, error: resError } = await client
      .from("assessment_results")
      .select(
        "id, invite_id, item_index, test_key, config, attempts, started_at, finished_at, interrupted_at, last_seen_at, score, total, answered, used_ms, out_of_time, details, integrity",
      )
      .in(
        "invite_id",
        inviteRows.map((i) => i.id),
      );
    fail(resError);
    results = (data ?? []) as PackageResult[];
  }
  return { pkg: (pkg as TestPackage | null) ?? null, invites: inviteRows, results };
}

export async function savePackage(input: {
  id?: string;
  orgId: string;
  requisitionId: string | null;
  name: string;
  tests: PackageTest[];
  deadline: string | null;
}): Promise<string> {
  const row = {
    name: input.name.trim(),
    requisition_id: input.requisitionId,
    tests: input.tests,
    deadline: input.deadline,
  };
  if (input.id) {
    const { error } = await db.from("assessment_packages").update(row).eq("id", input.id);
    fail(error);
    return input.id;
  }
  // created_by is filled in by the database: the signed-in person.
  const { data, error } = await db
    .from("assessment_packages")
    .insert({ ...row, org_id: input.orgId })
    .select("id")
    .single();
  if (error && /row-level security/i.test(error.message)) {
    throw new Error(
      "Only Admins and supervisors can make a package without a position. Choose a position you see.",
    );
  }
  fail(error);
  return (data as { id: string }).id;
}

export async function deletePackage(id: string) {
  const { error } = await db.from("assessment_packages").delete().eq("id", id);
  fail(error);
}

export async function addInvites(
  pkg: { id: string; org_id: string },
  people: { name: string; email: string | null; candidateId: string | null }[],
): Promise<PackageInvite[]> {
  const { data, error } = await db
    .from("assessment_invites")
    .insert(
      people.map((p) => ({
        package_id: pkg.id,
        org_id: pkg.org_id,
        candidate_id: p.candidateId,
        name: p.name.trim(),
        email: p.email?.trim() || null,
        // No deadline of their own: they follow the package's.
        deadline: null,
      })),
    )
    .select(
      "id, package_id, candidate_id, name, email, token, deadline, emailed_at, opened_at, completed_at, report_sent_at, created_at",
    );
  fail(error);
  return (data ?? []) as PackageInvite[];
}

export async function updateInviteDeadline(id: string, deadline: string | null) {
  const { error } = await db.from("assessment_invites").update({ deadline }).eq("id", id);
  fail(error);
}

export async function deleteInvite(id: string) {
  const { error } = await db.from("assessment_invites").delete().eq("id", id);
  fail(error);
}

/** The positions I see, for choosing which one a package is for. */
export function usePositions(orgId: string | null) {
  return useQuery({
    queryKey: ["reqs-for-packages", orgId],
    enabled: !!orgId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("requisitions")
        .select("id, title, status")
        .eq("org_id", orgId!)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as { id: string; title: string; status: string }[];
    },
  });
}

/** The personal link of an invite. */
export function inviteLink(token: string): string {
  const origin = typeof window === "undefined" ? "https://talentloom.org" : window.location.origin;
  return `${origin}/a/${token}`;
}
