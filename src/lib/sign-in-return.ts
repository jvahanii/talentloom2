// Where people go after signing in or creating an account: back to the part of
// Talentloom they set out from.

const under = (pathname: string, prefix: string) =>
  pathname === prefix || pathname.startsWith(prefix + "/");

/** Public pages that are menu items of their own: Aptitude, Find a job and the user guide. */
const PUBLIC_FEATURES = ["/aptitude", "/apply", "/docs"];

/**
 * Where the public header's "Sign in" brings someone back to: the page itself on
 * Aptitude, Find a job and the user guide, with its search but not its hash, which
 * the server never sees. Elsewhere, such as the home page, sign-in picks the place.
 */
export function signInReturnPath(pathname: string, searchStr = ""): string | undefined {
  return PUBLIC_FEATURES.some((p) => under(pathname, p)) ? pathname + searchStr : undefined;
}

/** The hiring pages: on the way to these, onboarding offers to bring in candidates. */
const HIRING = ["/pipeline", "/candidates", "/requisitions"];

export function isHiringPath(path: string): boolean {
  const pathname = path.split(/[?#]/, 1)[0];
  return HIRING.some((p) => under(pathname, p));
}
