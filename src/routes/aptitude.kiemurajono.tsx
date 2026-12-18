import { createFileRoute, redirect } from "@tanstack/react-router";

/** The serpentine sequence puzzle's earlier address. */
export const Route = createFileRoute("/aptitude/kiemurajono")({
  beforeLoad: () => {
    throw redirect({ to: "/aptitude/serpentine-sequence", statusCode: 301 });
  },
});
