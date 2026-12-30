import { supabase } from "@/integrations/supabase/app-client";

/**
 * Supervisor relationships, organisation-wide (person_supervisors): who
 * supervises whom. A person may have several supervisors. The database
 * refuses any relationship that would go round in a circle; the page also
 * offers only supervisors that don't.
 *
 * Most come from the active org chart, kept in step by the database whenever
 * the chart changes (from_chart): a unit's head supervises its members, and a
 * head is supervised by the head of the nearest unit above with a head. Admins
 * may add more by hand. Everyone reads them; only Admins change them.
 */

// The table lives in the external database; Lovable regenerates types.ts without it.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const db = supabase as any;

export type Edge = { person_id: string; supervisor_id: string };
/** A relationship as stored: from the active org chart, or made by hand. */
export type SupervisorRow = Edge & { from_chart: boolean };

export const supervisorsKey = (orgId: string | null) => ["person-supervisors", orgId];

export async function fetchSupervisors(orgId: string, client = db): Promise<SupervisorRow[]> {
  const { data, error } = await client
    .from("person_supervisors")
    .select("person_id, supervisor_id, from_chart")
    .eq("org_id", orgId)
    .order("created_at");
  if (error) throw error;
  return (data ?? []) as SupervisorRow[];
}

/** Adds relationships one at a time, so the circle check sees each before the next. */
export async function addSupervisors(orgId: string, edges: Edge[]) {
  for (const e of edges) {
    const { error } = await db.from("person_supervisors").insert({ org_id: orgId, ...e });
    // 23505: already there.
    if (error && error.code !== "23505") throw error;
  }
}

export async function removeSupervisor(orgId: string, e: Edge) {
  const { error } = await db
    .from("person_supervisors")
    .delete()
    .eq("org_id", orgId)
    .eq("person_id", e.person_id)
    .eq("supervisor_id", e.supervisor_id);
  if (error) throw error;
}

/** Whether making `supervisor` supervise `person` would close a circle. */
export function wouldCycle(edges: Edge[], person: string, supervisor: string): boolean {
  if (person === supervisor) return true;
  const up = new Map<string, string[]>();
  for (const e of edges) up.set(e.person_id, [...(up.get(e.person_id) ?? []), e.supervisor_id]);
  const seen = new Set<string>();
  const stack = [supervisor];
  while (stack.length) {
    const id = stack.pop()!;
    if (id === person) return true;
    if (seen.has(id)) continue;
    seen.add(id);
    stack.push(...(up.get(id) ?? []));
  }
  return false;
}
