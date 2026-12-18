import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import { lazy, Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import { LogOut, PanelLeftOpen } from "lucide-react";
import { clerkSignOut } from "@/lib/clerk";
import { useSession } from "@/lib/auth";
import { signInReturnPath } from "@/lib/sign-in-return";
import { PENDING_INVITE_KEY } from "@/routes/invite.$token";
import loomLogo from "@/assets/kawaii-loom-logo.png";

// The app's side menu; loaded only for a signed-in person who opens it.
const loadAppMenu = () => import("@/components/AppMenuDrawer");
const AppMenuDrawer = lazy(loadAppMenu);

/**
 * For a signed-in person: a tab on the page's left edge that opens the app's
 * side menu as a drawer, closed until they open it, so they can get back to
 * their work. Below the header on wide screens; at the bottom on phones, where
 * the edge under the header holds the page's own links.
 */
function AppMenuButton() {
  const { user, loading } = useSession();
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  if (loading || !user) return null;
  return (
    <>
      <button
        ref={button}
        type="button"
        onPointerEnter={() => void loadAppMenu()}
        onFocus={() => void loadAppMenu()}
        onClick={() => {
          setMounted(true);
          setOpen(true);
        }}
        className="fixed bottom-6 left-0 z-30 inline-flex items-center gap-2 rounded-r-[10px] border border-l-0 border-border bg-card py-2 pl-3 pr-3.5 text-sm font-medium text-foreground/80 shadow-md transition-colors hover:bg-secondary hover:text-foreground md:bottom-auto md:top-24"
        title="Open the Talentloom menu"
        aria-expanded={open}
      >
        <PanelLeftOpen className="h-4 w-4" />
        Open menu
      </button>
      {mounted && (
        <Suspense fallback={null}>
          <AppMenuDrawer
            open={open}
            onOpenChange={setOpen}
            onClosed={() => button.current?.focus()}
          />
        </Suspense>
      )}
    </>
  );
}

const NAV_LINK =
  "rounded-[8px] px-2 py-1 text-sm font-medium text-foreground/70 transition-colors hover:text-foreground";

function HeaderActions() {
  const { user, loading } = useSession();
  const navigate = useNavigate();
  // Signing in, or creating an account, on Aptitude, Find a job or the guide
  // brings them back to this page.
  const returnTo = useLocation({ select: (l) => signInReturnPath(l.pathname, l.searchStr) });
  const signedIn = !loading && Boolean(user);
  // Signed in with an invite link still unused in this tab (e.g. sign-in ended on a
  // public page): carry on to the invite, which joins the organisation.
  useEffect(() => {
    if (!signedIn) return;
    let token: string | null = null;
    try {
      token = window.sessionStorage.getItem(PENDING_INVITE_KEY);
    } catch {
      /* ignore */
    }
    if (token) navigate({ to: "/invite/$token", params: { token }, replace: true });
  }, [signedIn, navigate]);
  if (loading || !user) {
    return (
      <Link
        to="/auth"
        search={{ redirect: returnTo }}
        className="rounded-[10px] border border-foreground/20 bg-card px-3.5 py-1.5 text-sm font-semibold text-foreground transition-colors hover:border-foreground/50"
      >
        Sign in
      </Link>
    );
  }
  const name = (user.user_metadata?.full_name as string | undefined) || user.email || "Account";
  const initial = name.trim().charAt(0).toUpperCase();
  return (
    <div className="flex items-center gap-2 rounded-[10px] border border-border bg-card py-1 pl-1 pr-1.5">
      <div className="grid h-7 w-7 shrink-0 place-items-center rounded-[8px] bg-primary/30 text-xs font-bold text-foreground">
        {initial}
      </div>
      <span
        className="hidden max-w-40 truncate text-xs font-medium sm:inline"
        title={user.email ?? undefined}
      >
        {name}
      </span>
      <button
        onClick={async () => {
          await clerkSignOut();
          navigate({ to: "/" });
        }}
        className="rounded-[8px] p-1 text-foreground/60 hover:bg-secondary hover:text-foreground"
        title="Sign out"
        aria-label="Sign out"
      >
        <LogOut className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

/**
 * Header and footer for the public pages. `plain` gives the page a solid
 * background instead of the app's polka-dot one (used by the landing page).
 * `appMenu` lets a signed-in person open the app's side menu from the header
 * (the aptitude tests).
 */
export function MarketingShell({
  children,
  badge,
  plain = false,
  appMenu = false,
}: {
  children: ReactNode;
  badge?: ReactNode;
  plain?: boolean;
  appMenu?: boolean;
}) {
  return (
    <div className={`flex min-h-screen flex-col ${plain ? "bg-background" : ""}`}>
      <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur-sm">
        <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <Link to="/" className="flex items-center gap-2 rounded-[8px]">
              <img src={loomLogo} alt="" width={512} height={512} className="h-8 w-8 shrink-0" />
              <span className="text-lg font-semibold tracking-tight">Talentloom</span>
            </Link>
            {badge}
          </div>
          <div className="flex items-center gap-1 sm:gap-2">
            <Link to="/docs" className={`${NAV_LINK} hidden md:inline-block`}>
              User guide
            </Link>
            <Link to="/pulse" className={`${NAV_LINK} hidden md:inline-block`}>
              Surveys
            </Link>
            <Link to="/apply" className={`${NAV_LINK} hidden md:inline-block`}>
              Find a job
            </Link>
            <Link to="/aptitude" className={`${NAV_LINK} mr-2 hidden md:inline-block`}>
              Aptitude
            </Link>
            <HeaderActions />
          </div>
        </nav>
      </header>
      {appMenu && <AppMenuButton />}
      <main className="flex-1">{children}</main>
      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 text-sm sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p className="text-foreground/65">
            <span className="font-semibold text-foreground">Talentloom</span> — the free HR suite
          </p>
          <ul className="flex flex-wrap gap-x-5 gap-y-2">
            <li>
              <Link to="/docs" className="text-foreground/70 hover:text-foreground hover:underline">
                User guide
              </Link>
            </li>
            <li>
              <Link
                to="/pulse"
                className="text-foreground/70 hover:text-foreground hover:underline"
              >
                Talentloom Pulse
              </Link>
            </li>
            <li>
              <Link
                to="/apply"
                className="text-foreground/70 hover:text-foreground hover:underline"
              >
                Find a job
              </Link>
            </li>
          </ul>
        </div>
      </footer>
    </div>
  );
}
