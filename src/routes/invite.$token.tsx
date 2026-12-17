import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { getClerkToken, waitForClerk } from "@/lib/clerk";
import { redeemInvite, type InviteResult } from "@/lib/invite";
import { ensureMyProfile } from "@/lib/profile.functions";

/** Waits until the backend accepts the session (it can lag right after sign-in). */
async function waitForBackendToken(maxMs = 8000): Promise<boolean> {
  const start = Date.now();
  while (Date.now() - start < maxMs) {
    if (await getClerkToken()) return true;
    await new Promise((r) => setTimeout(r, 200));
  }
  return false;
}

export const Route = createFileRoute("/invite/$token")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Accept invite — Talentloom" },
      {
        name: "description",
        content: "Accept your invitation to join a hiring organisation on Talentloom.",
      },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: InvitePage,
});

export const PENDING_INVITE_KEY = "talently:pending-invite";

function InvitePage() {
  const { token } = Route.useParams();
  const navigate = useNavigate();
  const [message, setMessage] = useState("Checking your invite…");
  const [waiting, setWaiting] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      // Only someone with no session at all goes to sign in. Right after signing in
      // the backend token and, for a new account, the profile may not exist yet.
      const clerk = await waitForClerk();
      if (cancelled) return;
      if (!clerk?.session) {
        try {
          window.sessionStorage.setItem(PENDING_INVITE_KEY, token);
        } catch {
          /* ignore */
        }
        navigate({ to: "/auth" });
        return;
      }
      let result: InviteResult;
      let onboarded = true;
      try {
        if (!(await waitForBackendToken()))
          throw new Error("Could not confirm your sign-in. Reload the page to try again.");
        if (cancelled) return;
        // Creates the profile of a new account, which the invite is used as.
        onboarded = (await ensureMyProfile()).onboardingCompleted;
        if (cancelled) return;
        result = await redeemInvite(token);
      } catch (e) {
        // Forget an unusable invite, so public pages don't keep sending them back here.
        try {
          window.sessionStorage.removeItem(PENDING_INVITE_KEY);
        } catch {
          /* ignore */
        }
        if (!cancelled) {
          setMessage(e instanceof Error ? e.message : "This invite is invalid or has expired.");
          setFailed(true);
        }
        return;
      }
      if (cancelled) return;
      try {
        window.sessionStorage.removeItem(PENDING_INVITE_KEY);
        if (result.joined) window.localStorage.setItem("talently:current-org", result.orgId);
      } catch {
        /* ignore */
      }
      if (!result.joined) {
        setWaiting(true);
        setMessage(
          `Your Talentloom account is ready. You haven't been added to ${result.orgName ?? "the organisation"} yet: one of its admins will add you.`,
        );
        return;
      }
      // Someone new only confirms their name; others go straight to the organisation.
      navigate({ to: onboarded ? "/pipeline" : "/onboarding", replace: true });
    })();
    return () => {
      cancelled = true;
    };
  }, [token, navigate]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-6">
      <div className="w-full max-w-sm rounded-2xl border border-border bg-card p-6 text-center shadow-xl">
        <p className="text-lg font-semibold">
          {waiting ? "Account created" : "Organisation invite"}
        </p>
        <p className="mt-2 text-sm text-muted-foreground">{message}</p>
        {(waiting || failed) && (
          <a href="/" className="mt-4 inline-block text-sm font-medium text-primary underline">
            Back to the home page
          </a>
        )}
      </div>
    </div>
  );
}
