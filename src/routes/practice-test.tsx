import { createFileRoute, redirect } from "@tanstack/react-router";

/** The Mensa practice test's first address; it now lives under Aptitude. */
export const Route = createFileRoute("/practice-test")({
  beforeLoad: () => {
    throw redirect({ to: "/aptitude/mensa", statusCode: 301 });
  },
});
