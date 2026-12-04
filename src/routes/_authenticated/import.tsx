import { createFileRoute, redirect } from "@tanstack/react-router";

// Import is a tab on the Candidates page now; old links land there.
export const Route = createFileRoute("/_authenticated/import")({
  beforeLoad: () => {
    throw redirect({ to: "/candidates", search: { tab: "import" } });
  },
});
