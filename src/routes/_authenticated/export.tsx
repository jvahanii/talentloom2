import { createFileRoute, redirect } from "@tanstack/react-router";

// Export is a tab on the Candidates page now; old links land there.
export const Route = createFileRoute("/_authenticated/export")({
  beforeLoad: () => {
    throw redirect({ to: "/candidates", search: { tab: "export" } });
  },
});
