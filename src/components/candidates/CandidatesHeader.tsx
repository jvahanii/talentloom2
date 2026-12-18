/* The Candidates part of the app: one heading and one row of tabs over the
 * candidate flow (/pipeline) and the candidate list with its Import and
 * Export (/candidates), which stay pages of their own. */
import { LinkTabs, type LinkTab } from "@/components/ui/link-tabs";
import { useAccess } from "@/lib/access";

export type CandidatesTab = "flow" | "list" | "import" | "export";

export function CandidatesHeader({
  current,
  action,
}: {
  current: CandidatesTab;
  /** A button on the right of the heading, e.g. Add a candidate. */
  action?: React.ReactNode;
}) {
  const { isAdmin } = useAccess();
  const tabs: LinkTab[] = [
    { value: "flow", label: "Candidate flow", link: { to: "/pipeline" } },
    { value: "list", label: "Candidates", link: { to: "/candidates" } },
    // Import and Export are for Admins.
    ...(isAdmin
      ? [
          {
            value: "import",
            label: "Import",
            link: { to: "/candidates", search: { tab: "import" } },
          } as LinkTab,
          {
            value: "export",
            label: "Export",
            link: { to: "/candidates", search: { tab: "export" } },
          } as LinkTab,
        ]
      : []),
  ];
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 sm:flex sm:justify-between">
        <div className="min-w-0">
          <h1 className="font-display text-2xl font-bold sm:text-3xl">Candidates</h1>
          <p className="text-sm text-muted-foreground">
            Every person who could be your next great hire: keep them moving through the flow, or
            find them in the list.
          </p>
        </div>
        {action}
      </div>
      <LinkTabs tabs={tabs} current={current} label="Candidates" />
    </div>
  );
}
