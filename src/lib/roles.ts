/**
 * A person's role in an organisation. Admins see and manage everything; Managers
 * see their own and their whole reporting line's personal records and may open
 * positions; Employees see their own. Everyone sees colleagues' basic facts. The
 * database enforces all of this; the app only hides what the person can't use.
 */
export type OrgRole = "admin" | "manager" | "employee";

export const ORG_ROLES: OrgRole[] = ["admin", "manager", "employee"];

export const ROLE_LABELS: Record<OrgRole, string> = {
  admin: "Admin",
  manager: "Manager",
  employee: "Employee",
};

export const ROLE_DESCRIPTIONS: Record<OrgRole, string> = {
  admin: "Sees and manages everything in the organisation.",
  manager:
    "Sees salaries, absences and skill levels of the people they supervise, all the way down, and may open positions.",
  employee: "Sees their own records and colleagues' basic details.",
};

/** A role read from the database; anything unknown counts as the most limited. */
export function asOrgRole(value: unknown): OrgRole {
  return value === "admin" || value === "manager" ? value : "employee";
}
