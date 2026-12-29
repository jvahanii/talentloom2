import { useState, type ReactNode } from "react";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  KanbanSquare,
  Users,
  Briefcase,
  Settings,
  BarChart3,
  LogOut,
  Building2,
  Plus,
  Activity,
  UserRound,
  ShieldCheck,
  UsersRound,
  Sparkles,
  Workflow,
  CalendarDays,
  TrendingUp,
  Wallet,
  CircleHelp,
  Brain,
  Bot,
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/app-client";
import { clerkSignOut } from "@/lib/clerk";
import { useSession, type AppUser } from "@/lib/auth";
import { OrgProvider, useOrg } from "@/lib/org";
import { OrgPicker } from "@/components/OrgPicker";
import { amISuperuser } from "@/lib/admin.functions";
import { assistantAvailable } from "@/lib/workspace/agent.functions";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

// `org: true` items only make sense inside an organisation. Everyone sees the same
// menu; each page shows only what the person may see. An item stays lit on every
// page of its part (`also`): Candidates has the candidate flow, the list and the
// Admins' Import and Export as tabs; Aptitude tests has the test packages and the
// practice tests, which are public pages whose header opens this menu for a
// signed-in person, to get back. Without an organisation (`noOrgTo`) it opens the
// public tests, as there are no packages to show.
type NavItem = {
  to: string;
  label: string;
  icon: typeof Users;
  org: boolean;
  also?: string[];
  noOrgTo?: string;
};
const NAV: NavItem[] = [
  { to: "/pipeline", label: "Candidates", icon: Users, org: true, also: ["/candidates"] },
  { to: "/requisitions", label: "Positions", icon: Briefcase, org: true },
  {
    to: "/test-packages",
    label: "Aptitude tests",
    icon: Brain,
    org: false,
    also: ["/aptitude"],
    noOrgTo: "/aptitude",
  },
  { to: "/analytics", label: "Analytics", icon: BarChart3, org: true },
  { to: "/workspace", label: "Assistant", icon: Bot, org: true },
  { to: "/people", label: "People", icon: UsersRound, org: true },
  { to: "/org-chart", label: "Org chart & teams", icon: Workflow, org: true },
  { to: "/work-and-vacations", label: "Work and vacations", icon: CalendarDays, org: true },
  { to: "/skills", label: "Skills", icon: Sparkles, org: true },
  { to: "/career-paths", label: "Career paths", icon: TrendingUp, org: true },
  { to: "/compensation", label: "Compensation", icon: Wallet, org: true },
  { to: "/surveys", label: "Surveys", icon: Activity, org: false },
  { to: "/settings", label: "Settings", icon: Settings, org: false },
];

const under = (pathname: string, to: string) => pathname === to || pathname.startsWith(to + "/");

export function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { orgs, loaded } = useOrg();
  const noOrganisation = loaded && orgs.length === 0;
  const { data: me } = useQuery({
    queryKey: ["am-i-superuser"],
    queryFn: () => amISuperuser(),
    staleTime: Infinity,
    retry: false,
  });
  // The assistant needs a language model's key on the server.
  const { data: assistant } = useQuery({
    queryKey: ["assistant-available"],
    queryFn: () => assistantAvailable(),
    staleTime: Infinity,
    retry: false,
  });
  const items: NavItem[] = [
    ...(noOrganisation
      ? NAV.filter((item) => !item.org).map((item) => ({ ...item, to: item.noOrgTo ?? item.to }))
      : NAV.filter((item) => item.to !== "/workspace" || assistant?.available)),
    ...(me?.superuser ? [{ to: "/admin", label: "Superuser", icon: ShieldCheck, org: false }] : []),
  ];
  return (
    <nav className="flex flex-col gap-1">
      {noOrganisation && (
        // /pipeline shows onboarding or the create-organisation screen, as fits.
        <Link
          to="/pipeline"
          onClick={onNavigate}
          className="mb-1 flex items-center gap-2.5 rounded-lg border border-dashed border-primary/50 px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-secondary hover:text-foreground"
        >
          <Plus className="h-4 w-4" />
          Create organisation
        </Link>
      )}
      {items.map((item) => {
        const active = [item.to, ...(item.also ?? [])].some((to) => under(pathname, to));
        return (
          <Link
            key={item.to}
            to={item.to}
            onClick={onNavigate}
            className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition ${
              active
                ? "bg-primary/15 font-medium text-primary"
                : "text-muted-foreground hover:bg-secondary hover:text-foreground"
            }`}
          >
            <item.icon className="h-4 w-4" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function NavUser({ user, fullName }: { user: AppUser | null; fullName?: string | null }) {
  if (!user) return null;
  return (
    <div className="mt-auto flex items-center gap-2 border-t border-border px-2 pt-3">
      <div className="min-w-0 flex-1">
        <p className="truncate text-xs font-medium">
          {fullName || user.user_metadata?.full_name || user.email || "Account"}
        </p>
        <p className="truncate text-[11px] text-muted-foreground">{user.email}</p>
      </div>
    </div>
  );
}

// The user guide's section for each part of the app (ids of sections in /docs).
const GUIDE_SECTIONS: [string, string][] = [
  ["/pipeline", "recruiting"],
  ["/candidates", "recruiting"],
  ["/requisitions", "recruiting"],
  ["/test-packages", "test-packages"],
  ["/aptitude", "test-packages"],
  ["/analytics", "recruiting"],
  ["/workspace", "assistant"],
  ["/people", "organisations"],
  ["/org-chart", "org-chart"],
  ["/work-and-vacations", "work"],
  ["/skills", "skills"],
  ["/career-paths", "careers"],
  ["/compensation", "compensation"],
  ["/surveys", "pulse"],
  ["/settings", "settings"],
];

/**
 * Opens the user guide at the part about the current page, in a new tab so
 * whatever the person was doing stays open.
 */
function GuideLink() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const section = GUIDE_SECTIONS.find(([to]) => under(pathname, to))?.[1];
  return (
    <a
      href={section ? `/docs#${section}` : "/docs"}
      target="_blank"
      rel="noopener"
      className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-medium text-muted-foreground hover:bg-secondary hover:text-foreground"
      title="User guide for this page (opens in a new tab)"
      aria-label="User guide for this page, opens in a new tab"
    >
      <CircleHelp className="h-4 w-4" />
      <span className="hidden sm:inline">Guide</span>
    </a>
  );
}

/** Always in the top-right corner of the header. */
function SignOutButton() {
  const navigate = useNavigate();
  return (
    <button
      onClick={async () => {
        await clerkSignOut();
        navigate({ to: "/auth" });
      }}
      className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-medium text-muted-foreground hover:bg-secondary hover:text-foreground"
      title="Sign out"
      aria-label="Sign out"
    >
      <LogOut className="h-4 w-4" />
      <span className="hidden sm:inline">Sign out</span>
    </button>
  );
}

function OrgSwitcher() {
  const navigate = useNavigate();
  const { orgs, orgId, setOrgId, refresh } = useOrg();
  const [creating, setCreating] = useState(false);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [step, setStep] = useState<1 | 2>(1);
  const [accountType, setAccountType] = useState<"recruiter" | "candidate" | "">("");
  const [companyName, setCompanyName] = useState("");

  const resetDialog = () => {
    setStep(1);
    setAccountType("");
    setCompanyName("");
  };

  const handleChange = (value: string) => {
    if (value === "__new__") {
      resetDialog();
      setCreateDialogOpen(true);
      return;
    }
    setOrgId(value);
  };

  const handleOpenChange = (open: boolean) => {
    setCreateDialogOpen(open);
    if (!open) resetDialog();
  };

  const continueFromAccountType = () => {
    if (accountType === "candidate") {
      setCreateDialogOpen(false);
      resetDialog();
      navigate({ to: "/candidate/applications" });
      return;
    }
    if (accountType === "recruiter") setStep(2);
  };

  if (!orgId) return null;

  return (
    <>
      <Select value={orgId} onValueChange={handleChange}>
        <SelectTrigger
          disabled={creating}
          className="h-8 w-auto max-w-44 gap-1.5 border-border/70 bg-secondary/60 text-xs font-medium"
        >
          <Building2 className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
          <SelectValue placeholder="Choose organisation" />
        </SelectTrigger>
        <SelectContent>
          {orgs.map((o) => (
            <SelectItem key={o.org_id} value={o.org_id}>
              {o.name}
              {o.viaSuperuser && (
                <span className="ml-1.5 text-[10px] text-muted-foreground">superuser</span>
              )}
            </SelectItem>
          ))}
          <SelectItem value="__new__">
            <span className="inline-flex items-center gap-1.5">
              <Plus className="h-3.5 w-3.5" /> Create account
            </span>
          </SelectItem>
        </SelectContent>
      </Select>
      <Dialog open={createDialogOpen} onOpenChange={handleOpenChange}>
        <DialogContent>
          <form
            onSubmit={async (event) => {
              event.preventDefault();
              const name = companyName.trim();
              if (!name) return;
              setCreating(true);
              try {
                const { data: newId, error } = await supabase.rpc("create_organization", {
                  _name: name,
                });
                if (error) throw error;
                refresh();
                setOrgId(newId as string);
                setCreateDialogOpen(false);
                resetDialog();
                toast.success(`Account "${name}" created`);
              } catch (e) {
                toast.error(e instanceof Error ? e.message : "Failed to create account");
              } finally {
                setCreating(false);
              }
            }}
          >
            <DialogHeader>
              <DialogTitle>Create account</DialogTitle>
              <DialogDescription>
                {step === 1
                  ? "How will you use Talentloom?"
                  : "Tell us about your company to finish setting up your account."}
              </DialogDescription>
            </DialogHeader>

            {step === 1 ? (
              <div className="space-y-3 py-2">
                {[
                  {
                    value: "recruiter" as const,
                    icon: Briefcase,
                    title: "Recruiter",
                    description: "Manage positions, candidates and your team.",
                  },
                  {
                    value: "candidate" as const,
                    icon: UserRound,
                    title: "Candidate",
                    description: "Browse positions and keep track of your applications.",
                  },
                ].map((option) => {
                  const active = accountType === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => setAccountType(option.value)}
                      disabled={creating}
                      className={
                        "flex w-full items-start gap-3 rounded-xl border p-3 text-left transition " +
                        (active
                          ? "border-primary bg-primary/10"
                          : "border-input hover:bg-secondary/60")
                      }
                    >
                      <option.icon className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                      <span className="min-w-0">
                        <span className="block text-sm font-medium text-foreground">
                          {option.title}
                        </span>
                        <span className="block text-xs text-muted-foreground">
                          {option.description}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="space-y-4 py-2">
                <div className="space-y-2">
                  <Label htmlFor="company-name" required>
                    Organisation name
                  </Label>
                  <Input
                    id="company-name"
                    value={companyName}
                    onChange={(event) => setCompanyName(event.target.value)}
                    placeholder="e.g. Acme Inc."
                    autoFocus
                    disabled={creating}
                    required
                  />
                </div>
              </div>
            )}

            <DialogFooter>
              {step === 1 ? (
                <>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => handleOpenChange(false)}
                    disabled={creating}
                  >
                    Cancel
                  </Button>
                  <Button type="button" disabled={!accountType} onClick={continueFromAccountType}>
                    Continue
                  </Button>
                </>
              ) : (
                <>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setStep(1)}
                    disabled={creating}
                  >
                    Back
                  </Button>
                  <Button type="submit" disabled={creating || !companyName.trim()}>
                    {creating ? "Setting it up…" : "Create account"}
                  </Button>
                </>
              )}
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}

/** Shown to signed-in recruiters who belong to no organisation (e.g. theirs was deleted). */
function NoOrganisation() {
  const { setOrgId, refresh } = useOrg();
  const [name, setName] = useState("");
  const [creating, setCreating] = useState(false);
  return (
    <div className="mx-auto max-w-lg rounded-2xl border-2 border-border bg-card p-6 shadow-[0_4px_0_var(--brand-mint)]">
      <Building2 className="h-6 w-6 text-primary" />
      <h1 className="mt-2 text-xl font-bold">You don't have an organization yet</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        All of these settings and candidates, positions and the candidate flow live inside an
        organisation. Create your own, or join a team through an invite link from one of an
        organization's owners or admins.
      </p>
      <form
        className="mt-5 space-y-2"
        onSubmit={async (event) => {
          event.preventDefault();
          const trimmed = name.trim();
          if (!trimmed) return;
          setCreating(true);
          try {
            const { data: newId, error } = await supabase.rpc("create_organization", {
              _name: trimmed,
            });
            if (error) throw error;
            refresh();
            setOrgId(newId as string);
            toast.success(`"${trimmed}" created`);
          } catch (e) {
            toast.error(e instanceof Error ? e.message : "Failed to create the organisation");
          } finally {
            setCreating(false);
          }
        }}
      >
        <Label htmlFor="new-org-name" required>
          Organisation name
        </Label>
        <div className="flex flex-wrap gap-2">
          <Input
            id="new-org-name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="e.g. Acme Inc."
            className="min-w-52 flex-1"
            disabled={creating}
            required
          />
          <Button type="submit" disabled={creating || !name.trim()}>
            <Plus className="mr-1 h-4 w-4" />
            {creating ? "Creating…" : "Create organisation"}
          </Button>
        </div>
      </form>
      <p className="mt-5 text-xs text-muted-foreground">
        Joining an organization? Ask someone in it to invite you, then open the link from the
        invite. Pulse surveys work without an organisation. Or looking for jobs instead?{" "}
        <Link to="/candidate/applications" className="font-medium text-primary hover:underline">
          Go to my applications
        </Link>
        .
      </p>
    </div>
  );
}

function ShellInner({ children }: { children: ReactNode }) {
  const { user } = useSession();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { orgs, loaded, needsOrgChoice } = useOrg();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  // Pulse surveys can be personal, so they stay usable without an organisation.
  const noOrganisation = loaded && orgs.length === 0 && !pathname.startsWith("/surveys");
  const { data: profile } = useQuery({
    queryKey: ["profile", user?.id],
    enabled: !!user?.id,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("full_name")
        .eq("id", user!.id as string)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });
  // Same cached answer the menu uses for the Superuser item.
  const { data: me } = useQuery({
    queryKey: ["am-i-superuser"],
    queryFn: () => amISuperuser(),
    staleTime: Infinity,
    retry: false,
  });
  return (
    <div className="flex min-h-screen bg-background">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-56 flex-col border-r border-border bg-card p-4 md:flex">
        <Link to="/pipeline" className="mb-6 flex items-center gap-2 px-2">
          <KanbanSquare className="h-5 w-5 text-primary" />
          <span className="text-lg font-bold tracking-tight">Talentloom</span>
        </Link>
        <NavLinks />
        <NavUser user={user} fullName={profile?.full_name} />
      </aside>
      {mobileOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
          <aside className="absolute inset-y-0 left-0 flex w-56 flex-col border-r border-border bg-card p-4">
            <Link
              to="/pipeline"
              className="mb-6 flex items-center gap-2 px-2"
              onClick={() => setMobileOpen(false)}
            >
              <KanbanSquare className="h-5 w-5 text-primary" />
              <span className="text-lg font-bold tracking-tight">Talentloom</span>
            </Link>
            <NavLinks onNavigate={() => setMobileOpen(false)} />
            <NavUser user={user} fullName={profile?.full_name} />
          </aside>
        </div>
      )}
      <div className="flex min-w-0 flex-1 flex-col md:ml-56">
        <header className="sticky top-0 z-20 flex h-12 items-center gap-2 border-b border-border/70 bg-background/90 px-3 backdrop-blur md:px-4">
          <button
            className="rounded-md p-1.5 text-muted-foreground hover:bg-secondary md:hidden"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
          >
            <KanbanSquare className="h-5 w-5 text-primary" />
          </button>
          <div className="ml-auto flex items-center gap-2">
            {user && (
              <div className="flex items-center gap-2 rounded-xl border-2 border-border bg-card px-2 py-1 shadow-[0_2px_0_var(--brand-mint)]">
                <div className="grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 border-primary bg-primary/15 text-[11px] font-bold text-primary">
                  {(profile?.full_name || user.user_metadata?.full_name || user.email || "?")
                    .trim()
                    .charAt(0)
                    .toUpperCase()}
                </div>
                <span
                  className="hidden max-w-44 truncate text-xs font-medium sm:inline"
                  title={user.email ?? undefined}
                >
                  {profile?.full_name || user.user_metadata?.full_name || user.email}
                </span>
                {me?.superuser && (
                  <span className="hidden shrink-0 items-center gap-1 rounded-full bg-brand-butter px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-brand-ink sm:inline-flex">
                    <ShieldCheck className="h-3 w-3" />
                    Superuser
                  </span>
                )}
              </div>
            )}
            <OrgSwitcher />
            <GuideLink />
            {user && <SignOutButton />}
          </div>
        </header>
        <main className="flex-1 p-4 md:p-6">{noOrganisation ? <NoOrganisation /> : children}</main>
      </div>
      {needsOrgChoice && <OrgPicker />}
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <OrgProvider>
      <ShellInner>{children}</ShellInner>
    </OrgProvider>
  );
}
