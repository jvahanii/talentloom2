import { createFileRoute, redirect } from "@tanstack/react-router";

/** The matrix reasoning test's earlier address. */
export const Route = createFileRoute("/aptitude/mensa")({
  beforeLoad: () => {
    throw redirect({ to: "/aptitude/matrix-reasoning", statusCode: 301 });
  },
});
