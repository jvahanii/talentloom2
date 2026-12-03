import { supabase } from "@/integrations/supabase/app-client";

/**
 * Who besides Admins sees a position and its candidates (requisition_access).
 * Admins see every position; whoever opened a position sees it too. Only Admins
 * change these; someone who leaves the organisation loses theirs.
 */

// The table lives in the external database; the generated types don't know it.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const db = supabase as any;

export type PositionAccess = { requisitionId: string; userId: string };

export const positionAccessListKey = (orgId: string | null) => ["position-access", orgId];

/** Everyone given a position in the organisation (Admins see all; others their own). */
export async function fetchPositionAccess(orgId: string): Promise<PositionAccess[]> {
  const { data, error } = await db
    .from("requisition_access")
    .select("requisition_id, user_id")
    .eq("org_id", orgId);
  if (error) throw error;
  return ((data ?? []) as { requisition_id: string; user_id: string }[]).map((r) => ({
    requisitionId: r.requisition_id,
    userId: r.user_id,
  }));
}

export async function grantPositionAccess(
  orgId: string,
  requisitionId: string,
  userId: string,
  addedBy: string | null,
) {
  const { error } = await db
    .from("requisition_access")
    .upsert(
      { org_id: orgId, requisition_id: requisitionId, user_id: userId, added_by: addedBy },
      { onConflict: "requisition_id,user_id", ignoreDuplicates: true },
    );
  if (error) throw error;
}

export async function revokePositionAccess(requisitionId: string, userId: string) {
  const { error } = await db
    .from("requisition_access")
    .delete()
    .eq("requisition_id", requisitionId)
    .eq("user_id", userId);
  if (error) throw error;
}
