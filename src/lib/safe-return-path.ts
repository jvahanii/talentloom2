// Sign-in pages take a ?redirect= to return to afterwards. Only a path on this
// site may be used, or a link could send someone who just signed in to
// another site (an open redirect).
//
// TanStack Router keeps URL parameters a route's validateSearch leaves out,
// so a route must return `redirect: undefined` for a rejected value, and the
// page checks the value again before using it.

// Any origin will do: a path that leaves it leads to another site.
const HERE = "https://here.invalid";

export function safeReturnPath(value: unknown): string | undefined {
  if (typeof value !== "string" || !value.startsWith("/")) return undefined;
  // Read the path as a browser does. Browsers drop tabs and line breaks from a
  // URL and read "\" as "/", so "/<tab>/evil.example" would open evil.example.
  let url: URL;
  try {
    url = new URL(value, HERE);
  } catch {
    return undefined;
  }
  if (url.origin !== HERE) return undefined;
  return url.pathname + url.search + url.hash;
}
