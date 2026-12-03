import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/app-client";
import { useSession } from "@/lib/auth";
import { useOrg, type OrgRole } from "@/lib/org";
import { fetchSupervisors, supervisorsKey } from "@/lib/supervisors";
import { reportsBelow } from "@/lib/reportingLine";

/**
 * What the signed-in person may do in the current organisation, so the app can
 * hide what they can't use. The database decides for real (row-level security);
 * these mirror its rules:
 * - Admins see and manage everything.
 * - Users see their own records, read-only apart from their absences and skills.
 * - Supervisors (anyone who supervises someone; the relationships follow the
 *   active org chart) also see and record salaries, absences, work settings and
 *   skill levels of everyone below them, all the way down, and may open positions.
 * - Recruitment: Admins see every position; others the positions they opened or
 *   were given access to, with their candidates.
 */

// requisition_access lives in the external database; the generated types don't know it.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const db = supabase as any;

export const positionAccessKey = (orgId: string | null, me: string | null) => [
  "my-position-access",
  orgId,
  me,
];

export type Access = {
  role: OrgRole | null;
  me: string | null;
  isAdmin: boolean;
  /** Supervises someone (from the org chart or by hand), so has a reporting line. */
  isSupervisor: boolean;
  /** May open new positions. */
  canOpenPositions: boolean;
  /** Has any part of recruitment to see: Admins and supervisors, or anyone given a position. */
  canRecruit: boolean;
  /** Records of this person (salary, absences, work settings) may be changed by me. */
  canManage: (userId: string) => boolean;
  /** This person's personal records (salary, absence reasons, skill levels) are visible to me. */
  canSee: (userId: string) => boolean;
  /** Still finding out (role, supervisors or position access). */
  loading: boolean;
};

export function useAccess(): Access {
  const { orgId, role, loading: orgLoading } = useOrg();
  const { user } = useSession();
  const me = user?.id ?? null;
  const isAdmin = role === "admin";

  const supervisors = useQuery({
    queryKey: supervisorsKey(orgId),
    queryFn: () => fetchSupervisors(orgId as string),
    enabled: !!orgId && !!role && !isAdmin,
  });

  const positionAccess = useQuery({
    queryKey: positionAccessKey(orgId, me),
    enabled: !!orgId && !!me && !!role && !isAdmin,
    queryFn: async () => {
      const { count, error } = await db
        .from("requisition_access")
        .select("requisition_id", { count: "exact", head: true })
        .eq("org_id", orgId)
        .eq("user_id", me);
      if (error) throw error;
      return (count ?? 0) > 0;
    },
  });

  const reports = !isAdmin && me ? reportsBelow(supervisors.data ?? [], me) : new Set<string>();
  const isSupervisor = reports.size > 0;
  const canManage = (userId: string) => isAdmin || reports.has(userId);

  return {
    role,
    me,
    isAdmin,
    isSupervisor,
    canOpenPositions: isAdmin || isSupervisor,
    canRecruit: isAdmin || isSupervisor || positionAccess.data === true,
    canManage,
    canSee: (userId: string) => userId === me || canManage(userId),
    loading:
      orgLoading || (!isAdmin && !!role && (supervisors.isLoading || positionAccess.isLoading)),
  };
}
