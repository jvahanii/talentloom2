import { useQuery } from "@tanstack/react-query";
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

export type Access = {
  role: OrgRole | null;
  me: string | null;
  isAdmin: boolean;
  /** Supervises someone (from the org chart or by hand), so has a reporting line. */
  isSupervisor: boolean;
  /** May open new positions. */
  canOpenPositions: boolean;
  /** Records of this person (salary, absences, work settings) may be changed by me. */
  canManage: (userId: string) => boolean;
  /** This person's personal records (salary, absence reasons, skill levels) are visible to me. */
  canSee: (userId: string) => boolean;
  /** Still finding out (role or supervisors). */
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

  const reports = !isAdmin && me ? reportsBelow(supervisors.data ?? [], me) : new Set<string>();
  const isSupervisor = reports.size > 0;
  const canManage = (userId: string) => isAdmin || reports.has(userId);

  return {
    role,
    me,
    isAdmin,
    isSupervisor,
    canOpenPositions: isAdmin || isSupervisor,
    canManage,
    canSee: (userId: string) => userId === me || canManage(userId),
    loading: orgLoading || (!isAdmin && !!role && supervisors.isLoading),
  };
}
