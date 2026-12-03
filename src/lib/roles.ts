/**
 * A person's role in an organisation: a User, or an Admin, who sees and manages
 * everything. Supervising is not a role: whoever supervises someone (which
 * follows the active org chart) sees and records the personal records of their
 * whole reporting line and may open positions. Everyone sees colleagues' basic
 * facts. The database enforces all of this; the app only hides what the person
 * can't use. A User is stored as "employee".
 */
export type OrgRole = "admin" | "employee";

export const ORG_ROLES: OrgRole[] = ["employee", "admin"];

export const ROLE_LABELS: Record<OrgRole, string> = {
  admin: "Admin",
  employee: "User",
};

export const ROLE_DESCRIPTIONS: Record<OrgRole, string> = {
  admin: "Sees and manages everything in the organisation.",
  employee:
    "Sees their own records and colleagues' basic details; as someone's supervisor in the org chart, also their reporting line's.",
};

/** A role read from the database; anything else counts as a User. */
export function asOrgRole(value: unknown): OrgRole {
  return value === "admin" ? "admin" : "employee";
}
