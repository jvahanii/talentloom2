import { createFileRoute, redirect } from "@tanstack/react-router";

/** The matrix reasoning test's first address; it now lives under Aptitude. */
export const Route = createFileRoute("/practice-test")({
  beforeLoad: () => {
    throw redirect({ to: "/aptitude/matrix-reasoning", statusCode: 301 });
  },
});
