import { createFileRoute, useNavigate, Link, useRouter } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { SignIn, SignUp, useAuth } from "@clerk/clerk-react";
import { MarketingShell } from "@/components/MarketingShell";
import { getClerkToken } from "@/lib/clerk";
import { PENDING_INVITE_KEY } from "@/routes/invite.$token";
import { ACCOUNT_TYPE_KEY, CREATE_ORG_INTENT_KEY } from "@/routes/onboarding";
import { getSignInDestination } from "@/lib/profile.functions";
import { safeReturnPath } from "@/lib/safe-return-path";

async function waitForBackendToken(maxMs = 5000): Promise<void> {
  const start = Date.now();
  while (Date.now() - start < maxMs) {
    if (await getClerkToken()) return;
    await new Promise((r) => setTimeout(r, 150));
  }
}

export const Route = createFileRoute("/auth")({
  // Both keys always set, so a rejected value can't pass through from the URL
  // (TanStack Router keeps parameters validateSearch leaves out).
  validateSearch: (search: Record<string, unknown>): { mode?: "signup"; redirect?: string } => ({
    mode: search.mode === "signup" ? "signup" : undefined,
    redirect: safeReturnPath(search.redirect),
  }),
  head: () => ({ meta: [{ title: "Sign in — Talentloom" }] }),
  component: AuthPage,
});

const clerkAppearance = {
  variables: {
    colorPrimary: "#2fbf9f",
    colorText: "#4A3A55",
    borderRadius: "0.9rem",
    fontFamily: "Rubik, sans-serif",
  },
  elements: {
    card: "shadow-none bg-transparent",
    formButtonPrimary: "btn-teal rounded-xl",
  },
} as const;

function AuthPage() {
  const navigate = useNavigate();
  const router = useRouter();
  const { isLoaded, isSignedIn } = useAuth();
  const search = Route.useSearch();
  const searchMode = search.mode;
  // Checked again here: only a path on this site, never another site.
  const redirectTo = safeReturnPath(search.redirect);
  const [mode, setMode] = useState<"signin" | "signup">(
    searchMode === "signup" ? "signup" : "signin",
  );
  // Token of an invite link opened before signing in, if any.
  const [inviteToken, setInviteToken] = useState<string | null>(null);
  const invited = Boolean(inviteToken);
  // Where Clerk goes after signing in or up: back where they set out from, when
  // known, also after Google, which leaves this page. Set for sign-up too: someone
  // new who picks Google on the sign-in form becomes a sign-up, and without its own
  // fallback Clerk sends them to the home page, leaving the invite unused.
  const afterAuth = inviteToken ? `/invite/${inviteToken}` : (redirectTo ?? "/pipeline");

  useEffect(() => {
    if (searchMode !== "signup") return;
    // Arriving from the landing page's "Create organisation" button: after the
    // account exists, onboarding should open straight on naming the organisation.
    try {
      window.localStorage.setItem(CREATE_ORG_INTENT_KEY, "1");
      window.localStorage.setItem(ACCOUNT_TYPE_KEY, "recruiter");
    } catch {
      /* ignore */
    }
  }, [searchMode]);

  useEffect(() => {
    try {
      setInviteToken(window.sessionStorage.getItem(PENDING_INVITE_KEY));
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    if (!(isLoaded && isSignedIn)) return;
    let cancelled = false;
    void (async () => {
      await waitForBackendToken();
      if (cancelled) return;
      await router.invalidate();
      if (cancelled) return;
      // One sign-in for everyone: invites go to the invite page, and anyone with a
      // place to return to goes back there. Otherwise new organisations go to the
      // app, and the server picks an organisation, Pulse surveys or open positions.
      let to: "/pipeline" | "/surveys" | "/apply" = "/pipeline";
      let joiningOrCreating = false;
      let pendingInvite: string | null = null;
      try {
        pendingInvite = window.sessionStorage.getItem(PENDING_INVITE_KEY);
        joiningOrCreating =
          Boolean(pendingInvite) || window.localStorage.getItem(CREATE_ORG_INTENT_KEY) === "1";
      } catch {
        /* ignore */
      }
      if (pendingInvite) {
        // The invite page sets up the account and joins the organisation.
        navigate({ to: "/invite/$token", params: { token: pendingInvite }, replace: true });
        return;
      }
      if (redirectTo) {
        // Back where they set out from: the page that asked them to sign in (e.g.
        // Pulse surveys), or the part they chose before creating their account. A
        // new organisation is named on the way there (onboarding).
        window.location.replace(redirectTo);
        return;
      }
      if (!joiningOrCreating) {
        try {
          to = (await getSignInDestination()).to;
        } catch {
          /* fall back to the recruiter app, which handles onboarding */
        }
      }
      if (cancelled) return;
      navigate({ to, replace: true });
    })();
    return () => {
      cancelled = true;
    };
  }, [isLoaded, isSignedIn, navigate, router, redirectTo]);

  return (
    <MarketingShell>
      <div className="mx-auto max-w-md px-4 pt-8 pb-16 sm:pt-16">
        <div className="glass-strong rounded-3xl p-4 sm:p-8">
          <h1 className="text-center font-display text-2xl font-bold">
            {invited
              ? "You've been invited"
              : mode === "signin"
                ? "Sign in to Talentloom"
                : "All your HR in one place"}
          </h1>
          <p className="mt-1 text-center text-sm text-muted-foreground">
            {invited
              ? "Enter your email to sign in, or to create your account if you're new to Talentloom."
              : mode === "signin"
                ? "One sign-in for your organisation, job applications and surveys. New here? Enter your email and we'll create your account."
                : "Skills and multilearning, surveys, hiring with aptitude tests, org charts and pay, people and access rights, and work and vacations, free for your whole organisation."}
          </p>

          <div className="mt-6">
            {mode === "signin" ? (
              <SignIn
                routing="virtual"
                withSignUp
                appearance={clerkAppearance}
                fallbackRedirectUrl={afterAuth}
                signUpFallbackRedirectUrl={afterAuth}
              />
            ) : (
              <SignUp
                routing="virtual"
                appearance={clerkAppearance}
                fallbackRedirectUrl={afterAuth}
                signInFallbackRedirectUrl={afterAuth}
              />
            )}
          </div>

          <p className="mt-4 text-center text-sm text-muted-foreground">
            {mode === "signin" ? "Setting up Talentloom at work?" : "Already have an account?"}{" "}
            <button
              className="font-medium text-teal-700 hover:underline"
              onClick={() => {
                const next = mode === "signin" ? "signup" : "signin";
                // Signing up here means creating an organisation: after the account
                // exists, onboarding opens straight on naming it.
                try {
                  if (next === "signup") {
                    window.localStorage.setItem(CREATE_ORG_INTENT_KEY, "1");
                    window.localStorage.setItem(ACCOUNT_TYPE_KEY, "recruiter");
                  } else {
                    window.localStorage.removeItem(CREATE_ORG_INTENT_KEY);
                  }
                } catch {
                  /* ignore */
                }
                setMode(next);
              }}
            >
              {mode === "signin" ? "Create an organisation" : "Sign in"}
            </button>
          </p>
          <p className="mt-6 text-center text-xs text-muted-foreground">
            <Link to="/" className="hover:underline">
              ← See how Talentloom works
            </Link>
          </p>
        </div>
      </div>
    </MarketingShell>
  );
}
