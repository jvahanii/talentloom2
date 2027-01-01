import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { MarketingShell } from "@/components/MarketingShell";
import { DAILY_QUESTIONS, SUPERUSER_DAILY_QUESTIONS } from "@/lib/workspace/limits";
import { toast } from "sonner";
import loomLogo from "@/assets/kawaii-loom-logo.png";
import {
  Search,
  ArrowUpDown,
  CheckCircle2,
  CircleHelp,
  ChevronDown,
  FileText,
  Send,
  UserRound,
  FolderHeart,
  Building2,
  KanbanSquare,
  BarChart3,
  Download,
  Settings2,
  Sparkles,
  ShieldCheck,
  Smartphone,
  Clock3,
  LogIn,
  Mail,
  Users,
  KeyRound,
  Trash2,
  Star,
  Activity,
  ListChecks,
  Repeat,
  Link2,
  History,
  Lock,
  Copy,
  Upload,
  Mic,
  EyeOff,
  Inbox,
  Layers,
  Network,
  Merge,
  Palette,
  Plus,
  RefreshCw,
  Hash,
  TrendingUp,
  CalendarRange,
  Info,
  Boxes,
  Map as MapIcon,
  Workflow,
  CalendarDays,
  Wallet,
  Coins,
  Percent,
  GitCompare,
  Gift,
  Undo2,
  Globe,
  Route as RouteIcon,
  UserCheck,
  Palmtree,
  Brain,
  Bot,
  Camera,
  Maximize2,
  MousePointerClick,
  AlertTriangle,
  Eye,
  type LucideIcon,
} from "lucide-react";

export const Route = createFileRoute("/docs")({
  head: () => ({
    meta: [
      { title: "Talentloom user guide" },
      {
        name: "description",
        content:
          "Learn how to find positions, run your hiring organisation, organise and pay your people, follow them with Pulse surveys, and run aptitude tests with anti-cheat monitoring.",
      },
    ],
  }),
  component: Docs,
});

type Step = { icon: LucideIcon; text: React.ReactNode };

function StepList({ steps, delay = 0 }: { steps: Step[]; delay?: number }) {
  return (
    <ol className="mt-4 grid gap-2.5">
      {steps.map((s, i) => (
        <li
          key={i}
          className="pop-in flex items-start gap-3 rounded-2xl border-2 border-border bg-secondary/60 px-4 py-3 text-sm"
          style={{ animationDelay: `${delay + i * 0.05}s` }}
        >
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border-2 border-primary bg-accent text-accent-foreground shadow-[0_2px_0_var(--brand-bubblegum)]">
            <s.icon className="h-4 w-4" />
          </span>
          <span className="pt-1 leading-relaxed">{s.text}</span>
        </li>
      ))}
    </ol>
  );
}

/** A "#" next to a heading: links to it, and copies the full address when clicked. */
function AnchorLink({ id, label }: { id: string; label: string }) {
  return (
    <a
      href={`#${id}`}
      onClick={() => {
        const url = `${window.location.origin}${window.location.pathname}#${id}`;
        void navigator.clipboard?.writeText(url).then(
          () => toast.success("Link copied"),
          () => undefined,
        );
      }}
      className="shrink-0 rounded-md p-1 text-muted-foreground opacity-60 hover:bg-secondary hover:text-primary hover:opacity-100 focus-visible:opacity-100"
      aria-label={`Link to ${label}`}
      title="Copy a link to this part of the guide"
    >
      <Hash className="h-4 w-4" />
    </a>
  );
}

function Section({
  id,
  icon: Icon,
  title,
  blurb,
  children,
}: {
  id: string;
  icon: LucideIcon;
  title: string;
  blurb: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="glass pop-in scroll-mt-24 rounded-3xl p-6 sm:p-8">
      <div className="flex items-center gap-3">
        <span className="wiggle-hover grid h-11 w-11 shrink-0 place-items-center rounded-2xl border-2 border-primary bg-muted text-brand-berry shadow-[0_3px_0_var(--brand-mint)]">
          <Icon className="h-5 w-5" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="font-display text-xl font-bold">{title}</h2>
          <p className="text-sm text-muted-foreground">{blurb}</p>
        </div>
        <AnchorLink id={id} label={title} />
      </div>
      {children}
    </section>
  );
}

/** A titled group of steps inside a section; with an id it can be linked to. */
function Topic({ id, title, children }: { id?: string; title: string; children: React.ReactNode }) {
  return (
    // data-toc-title puts the topic in the contents.
    <div id={id} data-toc-title={id ? title : undefined} className="mt-6 scroll-mt-24">
      <div className="flex items-center gap-1">
        <h3 className="font-display text-base font-semibold">{title}</h3>
        {id && <AnchorLink id={id} label={title} />}
      </div>
      {children}
    </div>
  );
}

function Fact({ icon: Icon, text }: { icon: LucideIcon; text: React.ReactNode }) {
  return (
    <li className="flex items-start gap-3 rounded-2xl border-2 border-border bg-card px-4 py-3 text-sm shadow-[0_3px_0_var(--brand-mint)]">
      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand-butter/70 text-brand-ink">
        <Icon className="h-4 w-4" />
      </span>
      <span className="pt-1 leading-relaxed">{text}</span>
    </li>
  );
}

const CONTENTS = [
  { id: "getting-started", label: "Getting started" },
  { id: "candidates", label: "For candidates" },
  { id: "recruiting", label: "For recruiting teams" },
  { id: "organisations", label: "Organisations & people" },
  { id: "org-chart", label: "Org chart & teams" },
  { id: "work", label: "Work and vacations" },
  { id: "skills", label: "Skills" },
  { id: "learning", label: "Learning together" },
  { id: "careers", label: "Career paths" },
  { id: "compensation", label: "Compensation" },
  { id: "pulse", label: "Talentloom Pulse" },
  { id: "aptitude", label: "Aptitude tests" },
  { id: "settings", label: "Settings" },
  { id: "good-to-know", label: "Good to know" },
];

type TocTopic = { id: string; title: string };
type ReadingAt = { section: string | null; topic: string | null };

// A heading counts as being read once its top passes this line (px from the top
// of the window): below the sticky header, and past where a contents link lands.
const READ_LINE = 120;

/**
 * The topics of each section, read from the page (every Topic with an id), and
 * the section and topic being read, followed as the page scrolls.
 */
function useContents() {
  const [topics, setTopics] = useState<Record<string, TocTopic[]>>({});
  const [at, setAt] = useState<ReadingAt>({ section: null, topic: null });

  useEffect(() => {
    const found: Record<string, TocTopic[]> = {};
    for (const c of CONTENTS) {
      const el = document.getElementById(c.id);
      found[c.id] = el
        ? Array.from(el.querySelectorAll<HTMLElement>("[data-toc-title]")).map((t) => ({
            id: t.id,
            title: t.dataset.tocTitle ?? "",
          }))
        : [];
    }
    setTopics(found);

    const passed = (id: string) => {
      const el = document.getElementById(id);
      return Boolean(el && el.getBoundingClientRect().top <= READ_LINE);
    };
    let frame = 0;
    const update = () => {
      frame = 0;
      let section: string | null = null;
      for (const c of CONTENTS) if (passed(c.id)) section = c.id;
      // At the very end the last sections can't scroll up to the line: the last
      // one whose heading is on screen is the one being read.
      const atEnd =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      if (atEnd) {
        for (const c of CONTENTS) {
          const el = document.getElementById(c.id);
          if (el && el.getBoundingClientRect().top < window.innerHeight * 0.6) section = c.id;
        }
      }
      let topic: string | null = null;
      if (section) for (const t of found[section] ?? []) if (passed(t.id)) topic = t.id;
      setAt((prev) =>
        prev.section === section && prev.topic === topic ? prev : { section, topic },
      );
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return { topics, at };
}

/** Contents beside the guide on wide screens: stays in view, follows the reading. */
function ContentsSidebar({ topics, at }: { topics: Record<string, TocTopic[]>; at: ReadingAt }) {
  return (
    <aside className="hidden lg:col-start-1 lg:row-span-3 lg:row-start-1 lg:block">
      <nav
        aria-label="Contents"
        className="sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto pb-6 pr-1"
      >
        <p className="px-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Contents
        </p>
        <ol className="mt-2 space-y-0.5 text-sm">
          {CONTENTS.map((c) => {
            const current = at.section === c.id;
            const sub = topics[c.id] ?? [];
            return (
              <li key={c.id}>
                <a
                  href={`#${c.id}`}
                  aria-current={current && !at.topic ? "location" : undefined}
                  className={`block rounded-lg px-3 py-1.5 transition-colors ${
                    current
                      ? "bg-primary/15 font-semibold text-foreground"
                      : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                  }`}
                >
                  {c.label}
                </a>
                {current && sub.length > 0 && (
                  <ol className="my-1 ml-4 space-y-0.5 border-l-2 border-border pl-2 text-xs">
                    {sub.map((t) => (
                      <li key={t.id}>
                        <a
                          href={`#${t.id}`}
                          aria-current={at.topic === t.id ? "location" : undefined}
                          className={`block rounded-md px-2 py-1 transition-colors ${
                            at.topic === t.id
                              ? "font-semibold text-primary"
                              : "text-muted-foreground hover:text-foreground"
                          }`}
                        >
                          {t.title}
                        </a>
                      </li>
                    ))}
                  </ol>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
    </aside>
  );
}

/** Contents at the top of the guide on narrow screens: opens to every section and topic. */
function ContentsList({ topics }: { topics: Record<string, TocTopic[]> }) {
  const ref = useRef<HTMLDetailsElement>(null);
  // Close after a jump, so the list isn't in the way on the way back up.
  const close = () => {
    if (ref.current) ref.current.open = false;
  };
  return (
    <details ref={ref} className="glass group mt-6 rounded-3xl px-5 py-4 lg:hidden">
      <summary className="cursor-pointer list-none font-display text-base font-semibold">
        <span className="flex items-center justify-between gap-2">
          Contents
          <ChevronDown className="h-4 w-4 text-muted-foreground transition-transform group-open:rotate-180" />
        </span>
      </summary>
      <nav aria-label="Contents">
        <ol className="mt-3 space-y-2 text-sm">
          {CONTENTS.map((c) => (
            <li key={c.id}>
              <a href={`#${c.id}`} onClick={close} className="font-medium hover:text-primary">
                {c.label}
              </a>
              {(topics[c.id] ?? []).length > 0 && (
                <ol className="mt-1 ml-3 space-y-1 border-l-2 border-border pl-3 text-xs">
                  {(topics[c.id] ?? []).map((t) => (
                    <li key={t.id}>
                      <a
                        href={`#${t.id}`}
                        onClick={close}
                        className="text-muted-foreground hover:text-foreground"
                      >
                        {t.title}
                      </a>
                    </li>
                  ))}
                </ol>
              )}
            </li>
          ))}
        </ol>
      </nav>
    </details>
  );
}

function Docs() {
  const { topics, at } = useContents();
  return (
    <MarketingShell>
      {/* Wide screens: contents in a column of their own, beside the guide. */}
      <article className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14 lg:grid lg:max-w-6xl lg:grid-cols-[13rem_minmax(0,48rem)] lg:justify-center lg:gap-x-10 lg:[&>*:not(aside)]:col-start-2">
        <ContentsSidebar topics={topics} at={at} />
        {/* Hero */}
        <header className="glass-strong pop-in relative overflow-hidden rounded-3xl p-8 text-center sm:p-10">
          <div className="candy-stripes absolute inset-x-0 top-0 h-3" />
          <div className="bob mx-auto grid h-16 w-16 place-items-center rounded-3xl border-2 border-primary bg-accent shadow-[0_4px_0_var(--brand-bubblegum)]">
            <img
              src={loomLogo}
              alt="Talentloom loom mascot"
              width={512}
              height={512}
              loading="lazy"
              className="h-11 w-11"
            />
          </div>
          <h1 className="mt-4 font-display text-3xl font-bold sm:text-4xl">
            Talentloom <span className="text-duotone">user guide</span>
          </h1>
          <p className="mx-auto mt-3 max-w-md text-muted-foreground">
            Everything you need to find a position, run a clear hiring process, organise and pay
            your people, follow them with Pulse, or run aptitude tests — explained step by step.
          </p>
        </header>

        <ContentsList topics={topics} />

        <div className="mt-8 grid gap-6">
          <Section
            id="getting-started"
            icon={LogIn}
            title="Getting started"
            blurb="One sign-in for everyone."
          >
            <StepList
              steps={[
                {
                  icon: LogIn,
                  text: (
                    <>
                      Select <strong>Sign in</strong>. There are three ways in: continue with
                      Google, enter your email and password, or enter just your email and sign in
                      with a code we send to it. If the email is new, your account is created on the
                      spot: confirm the email with the code we send you. A password is optional: to
                      add one, select <strong>Forgot password?</strong> when you sign in and set it
                      with a code from your email.
                    </>
                  ),
                },
                {
                  icon: Building2,
                  text: (
                    <>
                      Setting up Talentloom at work? Select <strong>Create organisation</strong> on
                      the home page, or a section's own link such as{" "}
                      <strong>Try the org chart</strong>. After your account is created you name
                      your organisation, become an Admin in it and land on the part you chose;{" "}
                      <strong>Create organisation</strong> opens Skills. On the way to hiring you
                      can also bring in candidates or sample data first.
                    </>
                  ),
                },
                {
                  icon: Mail,
                  text: (
                    <>
                      Invited by email? Open the link in your invitation and sign in with the email
                      it was sent to. You join that organisation directly. A shared invite link
                      works the same way: sign in, or create your account, and you join as a User.
                    </>
                  ),
                },
                {
                  icon: UserRound,
                  text: (
                    <>
                      Signing in brings you back to where you set out from: the aptitude tests, the
                      job board, this guide or the page in the app you were opening. Creating your
                      account does the same. From the home page you land where you belong: the
                      organisation you last used, if you're in one; otherwise your surveys, if you
                      have any; otherwise the job board to explore open positions. A new account
                      made on the sign-in form is asked whether you're a recruiter or a candidate
                      the first time it opens a part of the app that needs an organisation.
                    </>
                  ),
                },
                {
                  icon: Activity,
                  text: (
                    <>
                      You don't need an organisation to use <a href="#pulse">Pulse surveys</a> or
                      the <a href="#aptitude">aptitude tests</a>. Without one, the menu shows only
                      Surveys, Aptitude tests and Settings, plus a link to create an organisation
                      when you want one.
                    </>
                  ),
                },
                {
                  icon: CircleHelp,
                  text: (
                    <>
                      Select <strong>Guide</strong> at the top of any page in the app to open this
                      guide in a new tab, at the part about that page; your work stays open. The
                      guide's contents run beside it on wide screens and open from{" "}
                      <strong>Contents</strong> at the top on phones.
                    </>
                  ),
                },
              ]}
            />
          </Section>

          <Section
            id="candidates"
            icon={Search}
            title="For candidates"
            blurb="From browsing to landing the position."
          >
            <StepList
              steps={[
                {
                  icon: Search,
                  text: (
                    <>
                      Select <strong>Explore open positions</strong> to browse the job board:
                      positions posted on Talentloom and job ads imported every morning from public
                      lists. Every matching position is listed, with a count above the list, and
                      each card shows the day it was added. An imported ad opens the original ad on
                      its own site.
                    </>
                  ),
                },
                {
                  icon: Search,
                  text: (
                    <>
                      Search by title, department or company. Separate several titles with commas —{" "}
                      <em>designer, product manager</em> shows positions matching either. Words in{" "}
                      <strong>Exclude</strong>, such as <em>senior, intern</em>, hide every ad that
                      contains them, and the count says how many were hidden. Filter by company and
                      sort by newest, rating, deadline or company.
                    </>
                  ),
                },
                {
                  icon: History,
                  text: (
                    <>
                      <strong>Active</strong> shows open positions, <strong>Past</strong> closed
                      ones (deadline passed, or no longer listed), and <strong>All</strong> both.
                    </>
                  ),
                },
                {
                  icon: FileText,
                  text: (
                    <>
                      Open a position to read its description, dates, and hiring manager, then
                      select <strong>Apply for this position</strong>.
                    </>
                  ),
                },
                {
                  icon: Send,
                  text: (
                    <>
                      Submit an application with your contact details and optional CV or cover
                      letter. You can apply without an account.
                    </>
                  ),
                },
                {
                  icon: UserRound,
                  text: (
                    <>
                      Sign in to connect your past applications (matched by email) and follow the
                      stage of each one in <strong>My applications</strong>.
                    </>
                  ),
                },
                {
                  icon: Star,
                  text: (
                    <>
                      Rate positions with the stars. Signed out, your rating is kept in this browser
                      for an hour and saved to your account when you select <strong>Sign in</strong>
                      . Signed in, sort by your ratings, see them under <strong>Rated</strong>, and
                      discard positions you're not interested in (they move to{" "}
                      <strong>Discarded</strong>). Your search, exclusions and filters are
                      remembered.
                    </>
                  ),
                },
                {
                  icon: FolderHeart,
                  text: (
                    <>
                      Use <strong>My documents</strong> to upload, label, rename, download, or
                      delete reusable CVs and cover letters.
                    </>
                  ),
                },
              ]}
            />
          </Section>

          <Section
            id="recruiting"
            icon={KanbanSquare}
            title="For recruiting teams"
            blurb="One shared candidate flow for your whole team."
          >
            <StepList
              steps={[
                {
                  icon: Building2,
                  text: (
                    <>
                      Set up in three short steps: choose <strong>Recruiter</strong>, name your
                      organisation, then bring in data — start with sample data, import candidates
                      from CSV, or skip and start empty.
                    </>
                  ),
                },
                {
                  icon: FileText,
                  text: (
                    <>
                      Create <strong>Positions</strong> with a department, hiring manager, status,
                      start date, application deadline, a link, public description, internal notes,
                      and attachments.
                    </>
                  ),
                },
                {
                  icon: KanbanSquare,
                  text: (
                    <>
                      Open <strong>Candidates</strong> in the side menu. Its{" "}
                      <strong>Candidate flow</strong> tab is a board to filter candidates by
                      position or source, add candidates, and move them through Applied, Screen,
                      Interview, Offer, Hired, and Rejected; the <strong>Candidates</strong> tab
                      lists them all, and Admins have <strong>Import</strong> and{" "}
                      <strong>Export</strong> tabs beside them.
                    </>
                  ),
                },
                {
                  icon: UserRound,
                  text: (
                    <>
                      Open a candidate to edit their contact details, position, source, stage,
                      rating, notes, and resume link. Upload or replace a CV and cover letter,
                      review stage history, or delete the record.
                    </>
                  ),
                },
                {
                  icon: Search,
                  text: (
                    <>
                      Use <strong>Candidates</strong> to search everyone in the organisation by
                      name, email, or position.
                    </>
                  ),
                },
                {
                  icon: BarChart3,
                  text: (
                    <>
                      Review <strong>Analytics</strong> for open positions, candidate totals, hires,
                      conversion, flow stages, source mix, and average time in stage.
                    </>
                  ),
                },
                {
                  icon: Download,
                  text: (
                    <>
                      Admins find <strong>Import</strong> and <strong>Export</strong> as tabs on the{" "}
                      <strong>Candidates</strong> page. Export downloads candidate or position CSVs;
                      Import previews, maps and uploads candidate CSV data. Download the import
                      template for the supported columns.
                    </>
                  ),
                },
              ]}
            />

            <Topic id="assistant" title="Ask the assistant">
              <StepList
                steps={[
                  {
                    icon: Bot,
                    text: (
                      <>
                        Open <strong>Assistant</strong> in the side menu and ask about your
                        organisation in your own words, for example "Which positions are open, and
                        who is furthest along on each?", "Who is away next week?" or "Which
                        strategic skills do too few people have?". Follow-up questions work: it
                        remembers the conversation until you leave the page.
                      </>
                    ),
                  },
                  {
                    icon: Search,
                    text: (
                      <>
                        It looks up the answer in the organisation you have selected: candidates and
                        positions, people and supervisors, teams, org charts, skills and how they
                        have changed, career paths, salaries, bonuses, absences, vacation balances,
                        holidays and aptitude tests. Surveys are those on your Surveys page,
                        whichever organisation you have selected. It uses the same figures as the
                        pages. It doesn't read attached files, such as CVs. It takes at most eight
                        rounds of look-ups for one question, and says so if it can't find the
                        answer.
                      </>
                    ),
                  },
                  {
                    icon: Lock,
                    text: (
                      <>
                        It has your access rights, so it finds only what you can open yourself.
                        Survey answers stay without names. It can only read: it never changes a
                        record or sends a message.
                      </>
                    ),
                  },
                  {
                    icon: Globe,
                    text: (
                      <>
                        The answers are written by a language model, Google Gemini, reached through
                        Vercel. Your question and the records it looks up for it are sent there:
                        names, email addresses and notes, and, if you ask about them, salaries,
                        absences and their kinds (sick leave too), test results, and survey answers.
                        The note on an absence is sent only when you ask about a person by name.
                        Nothing is sent unless you ask.
                      </>
                    ),
                  },
                  {
                    icon: Info,
                    text: (
                      <>
                        It can be wrong, so check anything you are going to act on. Each person can
                        ask {DAILY_QUESTIONS} questions a day, and superusers{" "}
                        {SUPERUSER_DAILY_QUESTIONS}.
                      </>
                    ),
                  },
                ]}
              />
            </Topic>
          </Section>

          <Section
            id="organisations"
            icon={Users}
            title="Organisations & people"
            blurb="Who is in, and what their access rights let them see and do."
          >
            <StepList
              steps={[
                {
                  icon: Building2,
                  text: (
                    <>
                      Candidates, positions and the candidate flow live inside an organisation. You
                      can belong to several: switch between them, or create another, from the
                      organisation menu at the top right.
                    </>
                  ),
                },
                {
                  icon: Users,
                  text: (
                    <>
                      The <strong>People</strong> page lists everyone in the organisation: name,
                      email, when they joined, their access and <a href="#teams">teams</a>, their{" "}
                      <a href="#skills">skills</a> and who they're{" "}
                      <a href="#learning">learning with</a>, and their{" "}
                      <a href="#salaries">salary</a>. Search finds people by name, email, skill or
                      level, and the sort menu orders the list by your reports first, name, Admins
                      first, newest or oldest. If you supervise people, they stand out with a blue
                      edge. On a phone each person shows as a card.
                    </>
                  ),
                },
                {
                  icon: Mail,
                  text: (
                    <>
                      To bring someone in, an Admin enters their email on the People page and picks
                      their access: User, unless Admin is chosen. Someone who already has an account
                      is added straight away; anyone else gets an invitation email that only they
                      can use, once. Or share an invite link: anyone who opens it and signs in joins
                      as a User, so share it only with people you want in. Invites and links expire
                      after 7 days; you can email an invite again, copy its link, or revoke it.
                    </>
                  ),
                },
                {
                  icon: KeyRound,
                  text: (
                    <>
                      What you may see and do comes from your <strong>access rights</strong>, which
                      build up in three layers. <strong>Every user</strong> sees their own records,
                      records their own absences and adds or removes their own skills, and sees
                      colleagues' names, access, teams, the org chart, who supervises whom, their
                      skills with levels, their absences with the kind and note, and who is on which{" "}
                      <a href="#careers">career step</a>. <strong>Supervising someone</strong> adds
                      rights over the people below you, all the way down — who supervises whom
                      follows the active org chart, see <a href="#supervisors">Supervisors</a>: you
                      see their salaries, bonuses and vacation days, record their salaries,
                      absences, skills, skill levels and career steps, and may open positions.{" "}
                      <strong>Admin</strong> is a special access right that an Admin gives on the
                      People page: an Admin sees and manages everything, including people and their
                      access, positions and candidates, salaries, org charts, teams and settings.
                      Skill levels are set only by an Admin or the person's supervisor. Whoever
                      creates an organisation is its first Admin.
                    </>
                  ),
                },
                {
                  icon: FileText,
                  text: (
                    <>
                      Positions and their candidates: Admins see them all. Others see the positions
                      they opened, and those an Admin shares with them from the people button on the
                      position's card, with their candidates.
                    </>
                  ),
                },
                {
                  icon: UserRound,
                  text: (
                    <>
                      An Admin changes people's access, names and teams and removes people; anyone
                      can change their own name and leave. An organisation always keeps at least one
                      Admin, so the last Admin can't leave or give up Admin access. A Talentloom
                      superuser, marked <em>Superuser</em> on the People page, counts as an Admin;
                      only another superuser can remove them or change their access.
                    </>
                  ),
                },
                {
                  icon: Trash2,
                  text: (
                    <>
                      An Admin can <strong>delete the organisation</strong> by typing its name to
                      confirm. This permanently removes its candidates, positions, history,
                      organisation surveys, teams and invites. Members keep their accounts and their
                      other organisations.
                    </>
                  ),
                },
              ]}
            />
          </Section>

          <Section
            id="org-chart"
            icon={Workflow}
            title="Org chart & teams"
            blurb="How the organisation is built, who supervises whom, and who works together."
          >
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
              <strong>Org chart & teams</strong> in the side menu has three tabs:{" "}
              <a href="#org-chart-units">Units</a>, <a href="#supervisors">Supervisors</a> and{" "}
              <a href="#teams">Teams</a>. It opens on the tab you used last.
            </p>

            <Topic id="org-chart-charts" title="Charts">
              <StepList
                steps={[
                  {
                    icon: Workflow,
                    text: (
                      <>
                        Keep as many charts as you like, for example today's and a planned one.{" "}
                        <strong>New chart</strong>, <strong>Rename</strong>, <strong>Copy</strong>{" "}
                        and <strong>Delete</strong> sit beside the chart picker. An empty chart can
                        also be filled with a copy of another chart. Everyone in the organisation
                        sees the active and past charts; planned charts only Admins. Admins change
                        them.
                      </>
                    ),
                  },
                  {
                    icon: Star,
                    text: (
                      <>
                        Each chart is <strong>Active</strong>, <strong>Past</strong> or{" "}
                        <strong>Planned</strong>. Only one chart is active: it is today's
                        organisation, and bonus schemes count people by its units. A new chart
                        starts as planned (the first one is active), and the page opens on the
                        active chart. On a past or planned chart, the bar under the picker offers{" "}
                        <strong>Make active</strong> and <strong>Mark as past</strong> or{" "}
                        <strong>Mark as planned</strong>. Making a chart active turns the old active
                        one into a past chart.
                      </>
                    ),
                  },
                  {
                    icon: GitCompare,
                    text: (
                      <>
                        <strong>Compare</strong> lists what changes from another chart to this one,
                        matching units by name. <strong>Print / PDF</strong> prints just the chart
                        across a landscape page.
                      </>
                    ),
                  },
                ]}
              />
            </Topic>

            <Topic id="org-chart-units" title="Units and their people">
              <StepList
                steps={[
                  {
                    icon: Building2,
                    text: (
                      <>
                        A unit, such as Finance or Accounting, has a name, an optional head, its
                        members and a note. Pick people from People or type a name by hand. Someone
                        is either a unit's head or one of its members, not both. A unit lists all
                        its members and grows as tall as they need. Click a unit to edit it;{" "}
                        <strong>+</strong> adds a unit within it.
                      </>
                    ),
                  },
                  {
                    icon: Layers,
                    text: (
                      <>
                        Drag a unit onto another to make it part of it, or to its left or right edge
                        to place it beside it. While you drag, every place it can land is outlined
                        and the box under the pointer says what a drop there does.
                      </>
                    ),
                  },
                  {
                    icon: Users,
                    text: (
                      <>
                        The <strong>People</strong> list beside the chart shows everyone in People.
                        Drag someone onto a unit to add them, or drag members between units. People
                        in no unit are shown in amber, with a count. Sort the list by name or by
                        unit.
                      </>
                    ),
                  },
                  {
                    icon: Undo2,
                    text: (
                      <>
                        The small × on a member or a head takes them off the chart straight away.
                        You have 8 seconds to select <strong>Undo</strong>.
                      </>
                    ),
                  },
                  {
                    icon: Search,
                    text: (
                      <>
                        <strong>Find a unit or person</strong> outlines what matches and opens
                        folded branches; Enter jumps to the first match. Fold any branch, or use{" "}
                        <strong>Collapse all</strong> and <strong>Expand all</strong>. Zoom out and
                        in, or <strong>Fit</strong> the chart to the width. Switch from{" "}
                        <strong>Tree</strong> to <strong>List</strong> to see the chart as an
                        indented list. You can edit in both.
                      </>
                    ),
                  },
                ]}
              />
            </Topic>

            <Topic id="org-chart-pay" title="Salaries on the chart">
              <StepList
                steps={[
                  {
                    icon: Coins,
                    text: (
                      <>
                        Turn on <strong>Show salaries</strong> to see salary costs a month and a
                        year: for the whole company, for each unit, and for each unit together with
                        the units within it. Someone in several units is counted once. Salaries come
                        from <a href="#salaries">People</a>. Admins see everyone's pay and the
                        totals; a supervisor sees the pay of the people below them, without totals.
                        The link icon by the name of someone whose details you may change opens them
                        on the People page.
                      </>
                    ),
                  },
                  {
                    icon: Percent,
                    text: (
                      <>
                        Select <strong>Bulk adjust %</strong> to raise or lower pay by a percentage
                        for the whole company, for everyone placed in the chart, or for one unit.
                        Pick the people and an effective date, select{" "}
                        <strong>Preview on chart</strong> to see the new costs on the chart, then
                        apply. Undo is offered right after.
                      </>
                    ),
                  },
                  {
                    icon: CalendarRange,
                    text: (
                      <>
                        On a past or planned chart, pay changes are only a plan. They are saved on
                        that chart and never change anyone's real pay or bonus. The cost summary
                        shows the chart's own people at their planned pay, next to today's real
                        costs and the difference. A pay button on a person plans their pay one by
                        one, and pay from a plan is tagged <strong>planned</strong>.{" "}
                        <strong>Discard planned pay</strong> removes the plans. When you make the
                        chart active, you can make its planned pay real or keep it as a plan.
                      </>
                    ),
                  },
                ]}
              />
            </Topic>

            <Topic id="supervisors" title="Supervisors">
              <StepList
                steps={[
                  {
                    icon: UserCheck,
                    text: (
                      <>
                        The <strong>Supervisors</strong> tab lists everyone and their supervisors. A
                        person can have several. It says how many have a supervisor, and people
                        without one are highlighted.
                      </>
                    ),
                  },
                  {
                    icon: Sparkles,
                    text: (
                      <>
                        Supervisor relationships follow the active org chart by themselves: a unit's
                        head supervises its members and is supervised by the head of the unit above.
                        When the chart changes, or another chart becomes active, they change with
                        it; to change one, change the chart. Admins can add more by hand; those show
                        on the active chart under the person's name as <em>also under</em>.
                        Relationships can't go round in a circle, so those aren't made.
                      </>
                    ),
                  },
                  {
                    icon: ShieldCheck,
                    text: (
                      <>
                        Only Admins change who supervises whom, since it decides what a supervisor
                        sees and changes: the salaries, absences, skill levels and career steps of
                        everyone below them here.
                      </>
                    ),
                  },
                ]}
              />
            </Topic>

            <Topic id="teams" title="Teams">
              <StepList
                steps={[
                  {
                    icon: Network,
                    text: (
                      <>
                        The <strong>Teams</strong> tab shows the organisation's teams and who is in
                        each. Teams belong to the whole organisation, not to a chart. A person can
                        be in several teams; people in no team are listed at the bottom. Old links
                        to the Teams page open this tab.
                      </>
                    ),
                  },
                  {
                    icon: Plus,
                    text: (
                      <>
                        Create a team with a name and an optional description, rename or describe it
                        right on its card, add people with <strong>+ Add person</strong>, take them
                        out with ×, or delete the team. Its people stay in the organisation.
                      </>
                    ),
                  },
                  {
                    icon: Users,
                    text: (
                      <>
                        On the <strong>People</strong> page, each person's teams show under their
                        title; Admins change them with <strong>+ Team</strong> and ×.
                      </>
                    ),
                  },
                  {
                    icon: Sparkles,
                    text: (
                      <>
                        Each team card lists the <strong>skills in the team</strong> — see{" "}
                        <a href="#skills-in-teams">Skills in teams</a>.
                      </>
                    ),
                  },
                  {
                    icon: Boxes,
                    text: (
                      <span id="teams-of-teams" className="scroll-mt-24">
                        <strong>Teams of teams</strong>, below the teams, put several teams together
                        — for example a product area. Name one, pick its teams and select{" "}
                        <strong>Create</strong>; add or remove teams on its card later. A team can
                        be in many teams of teams, but a team of teams holds only teams. Each card
                        shows how many people it has and the skills they share, and{" "}
                        <a href="#skills-development">Skill development</a> and{" "}
                        <a href="#bonus-schemes">bonus schemes</a> can treat a team of teams as one.
                      </span>
                    ),
                  },
                  {
                    icon: MapIcon,
                    text: (
                      <>
                        Teams can place themselves on the{" "}
                        <a href="#skills-topology">Org topology map</a> on the Skills page.
                      </>
                    ),
                  },
                  {
                    icon: ShieldCheck,
                    text: (
                      <>
                        Everyone in the organisation sees the teams; Admins change them. Leaving the
                        organisation takes a person out of its teams.
                      </>
                    ),
                  },
                ]}
              />
            </Topic>
          </Section>

          <Section
            id="work"
            icon={CalendarDays}
            title="Work and vacations"
            blurb="Working time, holidays, absences and vacation days."
          >
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
              <strong>Work and vacations</strong> in the side menu covers the organisation's working
              time and everyone's absences. Everyone sees everyone's absences in full, with the kind
              and note, and each person's working days; vacation balances only for themselves and,
              for supervisors, the people below them. Admins set the working time, holidays and
              kinds of absence. Dates, month and day names and the first day of the week follow your
              own browser's settings, for example 20.11.2026 with Monday first in Finland.
            </p>
            <StepList
              steps={[
                {
                  icon: CalendarDays,
                  text: (
                    <>
                      The <strong>Calendar</strong> shows a month of national holidays, the
                      organisation's own days off and everyone's absences, sized to fit the screen.
                      Each day shows two absences and <strong>+N more</strong>; click a day to see
                      all of it. Find a person or a kind of absence with the search.
                    </>
                  ),
                },
                {
                  icon: Plus,
                  text: (
                    <>
                      <strong>Add an absence</strong>: pick the person, the kind of absence, the
                      dates and an optional note. You add and change your own absences, supervisors
                      those of the people below them, and Admins everyone's. The dialog shows how
                      many vacation days the person has left, when you may see their balance. A
                      person can't have two absences on the same day: you are warned and offered the
                      existing one to edit instead.
                    </>
                  ),
                },
                {
                  icon: Palmtree,
                  text: (
                    <>
                      <strong>Vacation days</strong> lists the days earned, used and left this
                      vacation year: your own, and as a supervisor or Admin those of the people you
                      manage. It is a demo calculation: by default 2.5 days for each month from 1
                      April. Open a person to set their own working week, hours, holidays and days a
                      month, or enter earned and used days by hand.
                    </>
                  ),
                },
                {
                  icon: Globe,
                  text: (
                    <>
                      <strong>Holidays and days off</strong> lists national holidays for one or more
                      countries (Finland by default). Any holiday can be made a working day, and the
                      organisation can add its own days off, once or every year.
                    </>
                  ),
                },
                {
                  icon: Palette,
                  text: (
                    <>
                      <strong>Kinds of absence</strong> has the built-in kinds: annual, unpaid, sick
                      and other, plus the statutory leave of the person's country. Add the
                      organisation's own, such as <em>pekkasvapaa</em>, with a name, a colour and
                      whether it uses vacation days. A removed kind is no longer offered, but
                      absences already marked with it keep it, and it can be brought back.
                    </>
                  ),
                },
                {
                  icon: Clock3,
                  text: (
                    <>
                      <strong>Working time</strong> sets the working days, hours a day, vacation
                      days a month and the month the vacation year starts.
                    </>
                  ),
                },
                {
                  icon: History,
                  text: (
                    <>
                      <strong>History</strong> records every change: who made it, when, and what it
                      was before and after. Filter it by kind of record and by person. Each
                      absence's dialog also shows its own history. The history can't be edited or
                      deleted.
                    </>
                  ),
                },
              ]}
            />
          </Section>

          <Section id="skills" icon={Sparkles} title="Skills" blurb="Who knows what, and how well.">
            <Topic id="skills-add" title="Add your skills">
              <StepList
                steps={[
                  {
                    icon: Star,
                    text: (
                      <>
                        List your skills in <strong>Settings → Profile</strong>: type a skill and
                        press Enter, or paste a comma-separated list, then{" "}
                        <strong>Save profile</strong>. Remove one with × or Backspace. The levels
                        show there, but they are set by your supervisor or an Admin.
                      </>
                    ),
                  },
                  {
                    icon: UserRound,
                    text: (
                      <>
                        Each organisation keeps its own skills and levels for you, so if you're in
                        several, you set your skills separately in each — Settings shows the
                        organisation you have selected; switch organisations at the top right. (
                        <a href="#skills-connect">Connected organisations</a> share one list.) Your
                        supervisors and Admins can also edit your skills on the People and Skills
                        pages.
                      </>
                    ),
                  },
                ]}
              />
            </Topic>

            <Topic id="skills-levels" title="Levels and colours">
              <StepList
                steps={[
                  {
                    icon: Layers,
                    text: (
                      <>
                        Each skill can have a level, picked on its chip. By default there are four:{" "}
                        <strong>Novice, Basic, Advanced and Master</strong>; a new skill starts with
                        no level. Everyone sees everyone's levels, but only an Admin or the person's
                        supervisor sets them — not the person themselves.
                      </>
                    ),
                  },
                  {
                    icon: Palette,
                    text: (
                      <>
                        Skills are coloured by level everywhere, from yellow for the lowest to pink
                        for the highest — with the default four, Novice yellow, Basic mint, Advanced
                        lavender and Master pink — and grey without a level.
                      </>
                    ),
                  },
                  {
                    icon: Settings2,
                    text: (
                      <>
                        Admins choose how many levels the organisation uses — from 2 to 7 — and what
                        they're called on the <strong>Levels</strong> tab of the Skills page, for
                        example in Finnish, or reset them; the tab shows only to Admins. If the
                        organisation lowers the number of levels, anyone above it shows at the
                        highest level until it's raised again.
                      </>
                    ),
                  },
                ]}
              />
            </Topic>

            <Topic id="skills-suggestions" title="Suggestions while you type">
              <StepList
                steps={[
                  {
                    icon: Search,
                    text: (
                      <>
                        As you type a new skill, a list shows the organisation's existing skills
                        that match — those starting with what you typed first, then the most common
                        — with how many people have each. Pick one with the arrow keys and Enter, or
                        click it; Escape closes the list.
                      </>
                    ),
                  },
                  {
                    icon: Copy,
                    text: (
                      <>
                        Typing an existing skill in different letters, such as <em>react</em> when{" "}
                        <em>React</em> exists, uses the existing spelling, so one skill isn't
                        written two ways.
                      </>
                    ),
                  },
                ]}
              />
            </Topic>

            <Topic id="skills-page" title="The Skills page">
              <StepList
                steps={[
                  {
                    icon: Sparkles,
                    text: (
                      <>
                        The <strong>Skills</strong> page in the side menu has a card for every skill
                        in the organisation, with who has it and at what level, most widely held
                        first. Search finds both skills and people. If you supervise people, they
                        stand out with a blue edge and a <em>your report</em> or <em>your line</em>{" "}
                        badge. The page has four tabs (Levels for Admins only) —{" "}
                        <strong>Skills</strong>, <a href="#skills-levels">Levels</a>,{" "}
                        <a href="#skills-development">Development</a> and the{" "}
                        <a href="#skills-topology">Org topology map</a> — and opens on the one you
                        used last.
                      </>
                    ),
                  },
                  {
                    icon: Plus,
                    text: (
                      <>
                        Add a skill with <strong>Add a skill</strong> at the top, or{" "}
                        <strong>+ Add person</strong> on a skill's card: to yourself, and as a
                        supervisor or Admin to the people you manage. Remove a skill right on the
                        card; Admins and supervisors also change levels there. Admins can add a
                        skill nobody has yet — choose <strong>Nobody yet</strong> as the person —
                        for example a skill the organisation wants people to learn. It gets a card
                        of its own, and an empty card can be removed with its bin icon. Admins mark
                        a skill <strong>strategic</strong> with the star on its card — one the
                        organisation wants to build up. Strategic skills come first with a badge,
                        the <strong>Strategic only</strong> filter shows just them, Development has
                        a quick <strong>Strategic skills</strong> choice, and Teams stars them.
                      </>
                    ),
                  },
                  {
                    icon: Link2,
                    text: (
                      <>
                        Drag a name onto another in the same card to have them{" "}
                        <a href="#learning">learn that skill together</a>.
                      </>
                    ),
                  },
                ]}
              />
            </Topic>

            <Topic id="skills-development" title="Skill development">
              <StepList
                steps={[
                  {
                    icon: TrendingUp,
                    text: (
                      <>
                        The <strong>Development</strong> tab on the Skills page charts how skill
                        levels have changed over time. Look at it <strong>by skill</strong> —{" "}
                        <strong>All skills</strong> for one line over every skill, any number of
                        skills ticked for a line each, or the quick{" "}
                        <strong>Strategic skills</strong> choice — <strong>by person</strong>, or{" "}
                        <strong>by team</strong>, where you can also pick a{" "}
                        <a href="#teams-of-teams">team of teams</a> to see its teams' people
                        together.
                      </>
                    ),
                  },
                  {
                    icon: CalendarRange,
                    text: (
                      <>
                        Choose a time frame: <strong>30 days</strong>, a calendar{" "}
                        <strong>Quarter</strong>, <strong>12 months</strong>,{" "}
                        <strong>All time</strong>, or <strong>Custom</strong> dates. The latest
                        changes are listed below the chart; <strong>Show all changes</strong> opens
                        the whole history. Changes are recorded from 5 November 2026 on.
                      </>
                    ),
                  },
                  {
                    icon: BarChart3,
                    text: (
                      <>
                        It's <strong>Cumulative</strong> by default: levels add up into level points
                        (Novice 1, Basic 2, …), so the total grows as people learn and as new people
                        gain a level. <strong>Average</strong> shows the average level of those who
                        have one — then a person's view has a line per skill.{" "}
                        <strong>Average (everyone)</strong> divides by everyone in the organisation
                        or team, counting people without the skill or a level as 0.
                      </>
                    ),
                  },
                  {
                    icon: Activity,
                    text: (
                      <>
                        <strong>Learning engagement</strong> under the chart shows who in the view
                        is <strong>actively learning</strong>: a level of theirs rose to a higher
                        one in the time frame, or they're in a <a href="#learning">Learning with</a>{" "}
                        group. A skill's first level is an assessment, not learning, so it doesn't
                        count. For each person it lists the skills they levelled up —{" "}
                        <strong>together with others</strong> (in a skill they learn in a group) or{" "}
                        <strong>on their own</strong> — and what they're learning with others. Those{" "}
                        <strong>not yet engaged</strong> are listed too, with any first levels
                        they've set.
                      </>
                    ),
                  },
                  {
                    icon: Info,
                    text: (
                      <>
                        <strong>How is this calculated?</strong> under the chart explains every
                        number. Your choices — view, skills, time frame and measure — are remembered
                        in your browser for each organisation.
                      </>
                    ),
                  },
                ]}
              />
            </Topic>

            <Topic id="skills-merge" title="Merge skills that mean the same">
              <StepList
                steps={[
                  {
                    icon: Merge,
                    text: (
                      <>
                        At the top of the Skills page, Talentloom suggests to Admins skills that
                        look like one thing written differently. It recognises other spellings and
                        punctuation (<em>Project-management</em>), singular and plural (
                        <em>Workshop</em> / <em>Workshops</em>), the same word in another form (
                        <em>Ratsastaminen</em> / <em>Ratsastus</em>, <em>Mentoring</em> /{" "}
                        <em>Mentorointi</em>), small typos, abbreviations (<em>PM</em> /{" "}
                        <em>Project management</em>) and <em>.js</em> variants. It doesn't know
                        synonyms or translations.
                      </>
                    ),
                  },
                  {
                    icon: Layers,
                    text: (
                      <>
                        Choose the name to <strong>Keep</strong> — the most common by default — and
                        select <strong>Merge</strong>. Everyone who has any of them gets the kept
                        name once, at the highest level they had, and their learning groups move
                        along. Only this organisation's skills change.
                      </>
                    ),
                  },
                  {
                    icon: EyeOff,
                    text: (
                      <>
                        <strong>Not the same</strong> hides a suggestion. It's remembered in your
                        browser only.
                      </>
                    ),
                  },
                  {
                    icon: Merge,
                    text: (
                      <>
                        To merge skills the suggestions don't catch — synonyms or translations such
                        as <em>Mentoring</em> and <em>Ohjaus</em> — select{" "}
                        <strong>Merge skills…</strong>, pick two or more skills, choose which name
                        to keep or type <strong>Another name…</strong>, and confirm.
                      </>
                    ),
                  },
                ]}
              />
            </Topic>

            <Topic id="skills-topology" title="Org topology map">
              <StepList
                steps={[
                  {
                    icon: Network,
                    text: (
                      <>
                        The <strong>Org topology map</strong> tab on the Skills page is where teams
                        place themselves by the scope of their skills mandate (functional to
                        expanding) and of their work mandate (tasks to expanding). Pick a team,
                        choose <strong>Where we are</strong> or <strong>Where we're heading</strong>
                        , then drag the team from the list onto the map or click any spot on it;
                        drag a dot to move it. A dot can sit anywhere within its square, and an
                        arrow joins where the team is to where it's heading. A team is placed by its
                        own members and by Admins; everyone else sees the map and can pick a team to
                        see where it is. It's based on the Org Topologies™ model
                        (orgtopologies.com).
                      </>
                    ),
                  },
                ]}
              />
            </Topic>

            <Topic id="skills-in-teams" title="Skills in teams">
              <StepList
                steps={[
                  {
                    icon: Network,
                    text: (
                      <>
                        Each card on the <a href="#teams">Teams</a> tab lists every skill its
                        members have, most widely held first, with how many have it. The colour is
                        the best level in the team; point at a skill to see who has it and at what
                        level.
                      </>
                    ),
                  },
                ]}
              />
            </Topic>

            <Topic id="skills-connect" title="Connect organisations">
              <StepList
                steps={[
                  {
                    icon: Link2,
                    text: (
                      <>
                        Organisations can be connected so they share their skill list, skill level
                        names and people's skills: someone in several connected organisations has
                        one list of skills and levels for all of them. Each organisation still sees
                        only its own people, and teams and learning groups stay separate.
                      </>
                    ),
                  },
                  {
                    icon: KeyRound,
                    text: (
                      <>
                        An Admin opens <strong>Settings → Connected organisations</strong> and
                        selects <strong>Create a connection code</strong>. An Admin of the other
                        organisation enters it under <strong>Connect with a code</strong>. A code
                        works once, for 7 days.
                      </>
                    ),
                  },
                  {
                    icon: Layers,
                    text: (
                      <>
                        On connecting, the skill lists are combined and the level names of the
                        organisation that made the code are used. Someone in both keeps every skill
                        from both, at the higher level.
                      </>
                    ),
                  },
                  {
                    icon: Trash2,
                    text: (
                      <>
                        An Admin can <strong>disconnect</strong> their organisation. It keeps a copy
                        of the shared skill list, level names and its people's skills, and from then
                        on they're separate again.
                      </>
                    ),
                  },
                ]}
              />
            </Topic>
          </Section>

          <Section
            id="learning"
            icon={Link2}
            title="Learning together"
            blurb="Pair people up to learn a skill."
          >
            <StepList
              steps={[
                {
                  icon: Link2,
                  text: (
                    <>
                      On the <a href="#skills-page">Skills page</a>, drag a name onto another name
                      in the same skill card. The two form a <strong>Learning with</strong> group,
                      listed at the bottom of the card and numbered next to their names. Drop
                      someone on a person already in a group and they join that group.
                    </>
                  ),
                },
                {
                  icon: Smartphone,
                  text: (
                    <>
                      On a phone, or without a mouse, tap one name and then the other. Tap the same
                      name again to cancel.
                    </>
                  ),
                },
                {
                  icon: Users,
                  text: (
                    <>
                      The <strong>Learning with</strong> column on the People page shows each
                      person's groups. <strong>Learn with…</strong> picks one of their skills and
                      someone else who has it; × takes them out of a group.
                    </>
                  ),
                },
                {
                  icon: Layers,
                  text: (
                    <>
                      A person is in one learning group per skill, but can learn different skills
                      with different people. Moving someone to another group takes them out of the
                      old one. Anyone in the organisation can arrange the groups.
                    </>
                  ),
                },
                {
                  icon: Trash2,
                  text: (
                    <>
                      A group left with one person disappears, and a person leaves a group when the
                      skill is removed from them or they leave the organisation.
                    </>
                  ),
                },
              ]}
            />
          </Section>

          <Section
            id="careers"
            icon={RouteIcon}
            title="Career paths"
            blurb="Where people can go next, and how ready they are."
          >
            <StepList
              steps={[
                {
                  icon: RouteIcon,
                  text: (
                    <>
                      <strong>Career paths</strong> in the side menu is a career map. Job families,
                      such as Engineering or Sales, are columns, and levels go from bottom to top.
                      Moving up a column is a promotion; an arrow is a move sideways to another
                      family. Start with <strong>Job family</strong>, then add its steps level by
                      level. <strong>Levels</strong> names the levels.
                    </>
                  ),
                },
                {
                  icon: Sparkles,
                  text: (
                    <>
                      A step has a name, a family, a level, an optional description and salary
                      range, and the <a href="#skills">skills</a> it asks for, each at a level.
                      Click a step to see its skills, the people on it and its moves sideways. There
                      you can also place someone on it, and Admins edit it or add a move to another
                      step.
                    </>
                  ),
                },
                {
                  icon: UserRound,
                  text: (
                    <>
                      Pick a person in <strong>Show the map for</strong> to see where they are and
                      what's next. Every step is coloured by how their skills fit:{" "}
                      <strong>Ready</strong> when they meet every skill it asks for,{" "}
                      <strong>Close</strong> when they meet at least half, and{" "}
                      <strong>Further</strong> otherwise. Their next options are outlined. A step
                      that asks for no skills stays neutral.
                    </>
                  ),
                },
                {
                  icon: ShieldCheck,
                  text: (
                    <>
                      Admins build the career map. Admins place anyone on it, and supervisors the
                      people below them. Everyone sees the map and who is on which step.
                    </>
                  ),
                },
              ]}
            />
          </Section>

          <Section
            id="compensation"
            icon={Wallet}
            title="Compensation"
            blurb="Salaries, their history, and bonus schemes."
          >
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
              <strong>Compensation</strong> in the side menu has two tabs,{" "}
              <a href="#salaries">Salaries</a> and <a href="#bonus-schemes">Bonus schemes</a>.
            </p>

            <Topic id="salaries" title="Salaries">
              <StepList
                steps={[
                  {
                    icon: Coins,
                    text: (
                      <>
                        Click the <strong>Salary</strong> column on the People page, or a row under
                        Compensation → Salaries, to open a person's salary history, newest first.{" "}
                        <strong>Add salary</strong> or <strong>Change salary</strong> records an
                        amount, a currency, whether it's monthly, annual or hourly, the date it
                        takes effect and an optional note, such as <em>Annual review</em>. The
                        dialog shows the change from the previous salary. A salary with a later date
                        is shown as scheduled.
                      </>
                    ),
                  },
                  {
                    icon: KeyRound,
                    text: (
                      <>
                        You see your own salary. Supervisors see and change the salaries of the
                        people below them, all the way down; Admins everyone's. Entries can be
                        edited or deleted.
                      </>
                    ),
                  },
                  {
                    icon: BarChart3,
                    text: (
                      <>
                        The <strong>Salaries</strong> tab lists the current salaries you can see,
                        their cost a year, since when, the salary before and the change in per cent
                        and in money. Totals at the top show the people with a salary, the cost a
                        year, the average change and the number of raises and decreases. Find a
                        person or sort by name, salary, change or latest change.
                      </>
                    ),
                  },
                  {
                    icon: Workflow,
                    text: (
                      <>
                        The org chart can show salary costs per unit and plan changes in bulk; see{" "}
                        <a href="#org-chart-pay">Salaries on the chart</a>.
                      </>
                    ),
                  },
                ]}
              />
            </Topic>

            <Topic id="bonus-schemes" title="Bonus schemes">
              <StepList
                steps={[
                  {
                    icon: Gift,
                    text: (
                      <>
                        A scheme has a name, a period, a target bonus (a per cent of annual salary,
                        or a fixed sum), a threshold, a cap and a status: Draft, Active or Closed.
                        Below the threshold nothing is paid. Above it, the bonus grows with the
                        results, up to the cap. New schemes are capped at 100% of the target.
                      </>
                    ),
                  },
                  {
                    icon: Users,
                    text: (
                      <>
                        <strong>Who the scheme covers</strong>: the entire company (where a new
                        scheme starts), org chart units with the units within them, teams,{" "}
                        <a href="#teams-of-teams">teams of teams</a> or people by name. Anyone can
                        be left out. People are worked out again each time, so someone who joins a
                        covered unit or team is included, and each person shows why. Units come from
                        the active org chart only, so a planned chart never changes anyone's bonus.
                        Targeting a unit or team carries a warning about local optimisation, and
                        targeting named people a strong one.
                      </>
                    ),
                  },
                  {
                    icon: ListChecks,
                    text: (
                      <>
                        A scheme has three steps. <strong>Measures and people</strong>: what the
                        bonus is paid for, each with a weight. A company-wide measure (EBITDA, cash
                        flow) has one result for everyone; a per-person measure (customer
                        satisfaction, own sales) has a result for each person.{" "}
                        <strong>Results</strong>: enter each achievement in per cent.{" "}
                        <strong>Payouts</strong>: each person's bonus and its status, with a{" "}
                        <strong>CSV</strong> download. Missing results count as 0 until they're in.
                      </>
                    ),
                  },
                  {
                    icon: BarChart3,
                    text: (
                      <>
                        Each scheme shows a summary: its people, the results completed, the average
                        achievement and the total payout. Annual salaries come from{" "}
                        <a href="#salaries">Salaries</a>. Admins set up bonus schemes; everyone sees
                        their own results, and supervisors those of the people below them.
                      </>
                    ),
                  },
                ]}
              />
            </Topic>
          </Section>

          <Section
            id="pulse"
            icon={Activity}
            title="Talentloom Pulse"
            blurb="Free surveys and structured interviews, compared round by round."
          >
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
              Pulse asks the same people the same questions again and again, so you can see what
              moved. Open <strong>Surveys</strong> in the menu, or read the overview on the{" "}
              <Link to="/pulse" className="font-medium text-primary hover:underline">
                Pulse page
              </Link>
              .
            </p>

            <Topic title="Create a survey">
              <StepList
                steps={[
                  {
                    icon: Activity,
                    text: (
                      <>
                        Select <strong>New survey</strong> and give it a title and description.
                        Choose the type: a <strong>survey</strong> people answer themselves, or a{" "}
                        <strong>structured interview</strong> you fill in while talking to someone.
                      </>
                    ),
                  },
                  {
                    icon: Users,
                    text: (
                      <>
                        Choose who owns it: just you, all organisations you're a member of, selected
                        organisations, or other people you invite by email as co-owners. Owners can
                        see and edit the survey.
                      </>
                    ),
                  },
                  {
                    icon: Link2,
                    text: (
                      <>
                        Choose how people answer: <strong>anyone with the link</strong>,{" "}
                        <strong>invited people only</strong>, or both.
                      </>
                    ),
                  },
                  {
                    icon: Building2,
                    text: (
                      <>
                        Turn on <strong>Share with my organisation</strong> to add every member of
                        the organisation you currently have open as an invited person. They find the
                        survey under <strong>Waiting for your answer</strong>, and are emailed when
                        you start a round.
                      </>
                    ),
                  },
                ]}
              />
            </Topic>

            <Topic title="Questions and measured things">
              <StepList
                steps={[
                  {
                    icon: ListChecks,
                    text: (
                      <>
                        Add questions in the <strong>Questions</strong> tab. Types: rating 1–5,
                        rating 1–5 with a reason, multiple choice (one or many), free text, and yes
                        / no. Mark a question required, reorder, or delete it.
                      </>
                    ),
                  },
                  {
                    icon: Layers,
                    text: (
                      <>
                        Give a statement a <strong>measured thing</strong> — for example "Wellbeing"
                        — to group it with the other statements that measure the same thing. Results
                        then show one average per measured thing as well as each statement.
                      </>
                    ),
                  },
                  {
                    icon: Upload,
                    text: (
                      <>
                        Use <strong>Import statements</strong> to paste many at once, one per line.
                        Write the measured thing first to group them, like{" "}
                        <em>Wellbeing; I feel rested at work</em>. Two columns copied from a
                        spreadsheet work too.
                      </>
                    ),
                  },
                  {
                    icon: Lock,
                    text: (
                      <>
                        Questions are locked while a round is open, so everyone in a round answers
                        the same thing. Close the round to edit; changes apply from the next round.
                        Keep wording stable so rounds stay comparable — deleting a question also
                        deletes its earlier answers.
                      </>
                    ),
                  },
                ]}
              />
            </Topic>

            <Topic title="Rounds and inviting people">
              <StepList
                steps={[
                  {
                    icon: Repeat,
                    text: (
                      <>
                        In <strong>Rounds & sharing</strong>, start a round — optionally with a
                        closing date. Starting a new round closes the current one. You can also
                        close or reopen a round by hand.
                      </>
                    ),
                  },
                  {
                    icon: Link2,
                    text: (
                      <>
                        <strong>Copy public link</strong> gives a link for the open round that
                        anyone can answer. These answers are anonymous and can't be followed from
                        round to round.
                      </>
                    ),
                  },
                  {
                    icon: Mail,
                    text: (
                      <>
                        In <strong>Invited people</strong>, add people one per line as "Name, email"
                        or just an email. Each gets a <strong>personal link</strong> that stays the
                        same for every round, which is what lets Pulse follow their answers over
                        time. An email already on the list is skipped.
                      </>
                    ),
                  },
                  {
                    icon: Send,
                    text: (
                      <>
                        When you start a round, Pulse emails each invited person their personal link
                        — switch this off before starting if you'd rather send the links yourself.
                        While a round is open, <strong>Email a reminder</strong> in Invited people
                        emails only those who haven't answered yet.
                      </>
                    ),
                  },
                  {
                    icon: Inbox,
                    text: (
                      <>
                        Invited people with a Talentloom account also see open rounds under{" "}
                        <strong>Waiting for your answer</strong> on their Surveys page.
                      </>
                    ),
                  },
                ]}
              />
            </Topic>

            <Topic title="Answering">
              <StepList
                steps={[
                  {
                    icon: Send,
                    text: (
                      <>
                        Open the link, answer, and select <strong>Send answers</strong>. No account
                        is needed. Each personal link can answer a round once.
                      </>
                    ),
                  },
                  {
                    icon: History,
                    text: (
                      <>
                        From the second round on, people answering through their personal link see
                        their own earlier answers under each question, newest first, with a small
                        trend for ratings. Turn this off per survey with{" "}
                        <strong>Show people their previous answers</strong> in the survey's
                        Settings.
                      </>
                    ),
                  },
                ]}
              />
            </Topic>

            <Topic title="Results">
              <StepList
                steps={[
                  {
                    icon: BarChart3,
                    text: (
                      <>
                        The <strong>Results</strong> tab shows every round side by side for each
                        question — averages for ratings, share of yes, counts per option, and the
                        written answers — with the change since the previous round.
                      </>
                    ),
                  },
                  {
                    icon: Layers,
                    text: (
                      <>
                        <strong>Measured things</strong> shows the average rating across each
                        group's statements per round.
                      </>
                    ),
                  },
                  {
                    icon: EyeOff,
                    text: (
                      <>
                        <strong>How each person moved</strong> compares each invited person's
                        average rating between the last two rounds. Your own row is marked{" "}
                        <strong>You</strong>; everyone else is shown as Person 1, Person 2, and so
                        on, without names or emails.
                      </>
                    ),
                  },
                  {
                    icon: Building2,
                    text: (
                      <>
                        If the survey is shared with organisations, filter results to one of them.
                        The filter counts invited people who are members of that organisation;
                        public-link answers can't be tied to an organisation and are left out.
                      </>
                    ),
                  },
                  {
                    icon: Download,
                    text: (
                      <>
                        <strong>Export CSV</strong> downloads every answer, one row per answer, with
                        round, time, question, measured thing, answer and reason. It opens directly
                        in Excel.
                      </>
                    ),
                  },
                ]}
              />
            </Topic>

            <Topic title="Structured interviews">
              <StepList
                steps={[
                  {
                    icon: Mic,
                    text: (
                      <>
                        For an interview-type survey, add people in <strong>Interviewees</strong>,
                        start a round, then use <strong>Run interview</strong> to pick a person and
                        record their answers yourself. Results compare rounds the same way.
                      </>
                    ),
                  },
                ]}
              />
            </Topic>

            <Topic title="Managing a survey">
              <StepList
                steps={[
                  {
                    icon: Settings2,
                    text: (
                      <>
                        The survey's <strong>Settings</strong> tab changes its title, description,
                        owners, and how people answer.
                      </>
                    ),
                  },
                  {
                    icon: Copy,
                    text: (
                      <>
                        <strong>Duplicate survey</strong> copies the settings, owners and questions
                        into a new survey. Rounds, answers and invited people are not copied.
                      </>
                    ),
                  },
                  {
                    icon: Trash2,
                    text: (
                      <>
                        <strong>Delete survey</strong> removes it with all its answers. If you
                        created a survey for organisations and have since left all of them, only
                        someone in one of those organisations can delete it.
                      </>
                    ),
                  },
                ]}
              />
            </Topic>

            <Topic title="Who sees what">
              <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
                <Fact
                  icon={ShieldCheck}
                  text={
                    <>
                      Only the survey's owners and the Admins of its organisations see the list of
                      invited people and their personal links.
                    </>
                  }
                />
                <Fact
                  icon={History}
                  text={
                    <>
                      Earlier answers are shown only to the person who gave them, through their own
                      personal link.
                    </>
                  }
                />
                <Fact
                  icon={Activity}
                  text={<>Pulse is free, and personal surveys work without an organisation.</>}
                />
              </ul>
            </Topic>
          </Section>

          <Section
            id="aptitude"
            icon={Brain}
            title="Aptitude tests"
            blurb="Free practice tests with optional anti-cheat monitoring and local webcam checks."
          >
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
              Open{" "}
              <Link to="/aptitude" className="font-medium text-primary hover:underline">
                Aptitude
              </Link>{" "}
              in the top menu to practise. Every test is free, works without sign-in, and generates
              a fresh set of questions each time. In the app, <strong>Aptitude tests</strong> in the
              side menu has two tabs: <strong>Test packages</strong>, to send tests to candidates
              (see <a href="#test-packages">Test packages for candidates</a>), and{" "}
              <strong>Practice tests</strong>, to take each test yourself. Signed in, the test pages
              have an <strong>Open menu</strong> tab on the left edge (at the bottom on phones) that
              opens the app's side menu, to get back to your work.
            </p>

            <Topic id="aptitude-tests" title="The tests">
              <StepList
                steps={[
                  {
                    icon: Brain,
                    text: (
                      <>
                        <strong>Matrix reasoning</strong> (45 picture puzzles, six choices each,
                        optional timer) and <strong>Matrigma</strong> (15 adaptive picture puzzles
                        that get harder after right answers, with optional real-test limits of 12
                        minutes total and 60 seconds per puzzle).
                      </>
                    ),
                  },
                  {
                    icon: Hash,
                    text: (
                      <>
                        <strong>Number series</strong> (20 series where you find the next one or two
                        numbers, with every rule explained at the end) and{" "}
                        <strong>Reading comprehension</strong> (4 short texts and 16 true / false /
                        can't tell statements, with explanations).
                      </>
                    ),
                  },
                  {
                    icon: Clock3,
                    text: (
                      <>
                        <strong>Cognitive assessment</strong> (50 quick questions that mix verbal,
                        numerical and abstract reasoning, with an optional timer that suggests 12
                        minutes: answer as many as you can and skip the ones that take too long;
                        every answer is explained at the end).
                      </>
                    ),
                  },
                  {
                    icon: Globe,
                    text: (
                      <>
                        <strong>Personality</strong> lets you choose any length from 1 to 200
                        statements, shows your profile across five broad traits with no right or
                        wrong answers, and is available in 9 languages. Like the other tests, it can
                        be ended early: the profile is then built from the statements answered.
                      </>
                    ),
                  },
                  {
                    icon: Brain,
                    text: (
                      <>
                        <strong>Serpentine sequence puzzle</strong> (5 to 100 winding rows of
                        figures, your choice, whose shape, colour, size and dot each follow their
                        own rule: they repeat, come in runs, go there and back, grow a run at a time
                        or go with another feature; pick the one or two figures that come next from
                        eight choices, with every answer explained).
                      </>
                    ),
                  },
                  {
                    icon: Info,
                    text: (
                      <>
                        Every test can be ended early with the button at its top,{" "}
                        <strong>Finish</strong> (<strong>End test</strong> on Matrigma and the
                        personality questionnaire): it asks first, then shows the results of what
                        was answered.
                      </>
                    ),
                  },
                  {
                    icon: Info,
                    text: (
                      <>
                        These are independent practice tests created by Talentloom — they are not
                        affiliated with Mensa, Assessio (Matrigma), The Predictive Index (cognitive
                        assessment) or any other test maker, and they do not produce an official IQ
                        score.
                      </>
                    ),
                  },
                ]}
              />
            </Topic>

            <Topic id="aptitude-anticheat" title="Anti-cheat & integrity mode">
              <StepList
                steps={[
                  {
                    icon: ShieldCheck,
                    text: (
                      <>
                        Before pressing Start on any test, tick{" "}
                        <strong>Turn on anti-cheat monitoring</strong> inside{" "}
                        <strong>Anti-cheat &amp; integrity mode</strong>. Answer hints such as{" "}
                        <strong>Show the answer</strong> are hidden for the whole session, and a
                        live status bar tracks the session above the test.
                      </>
                    ),
                  },
                  {
                    icon: EyeOff,
                    text: (
                      <>
                        The moment focus leaves the test window or you switch browser tabs, the
                        question is blurred behind a <strong>Test paused — screen shielded</strong>{" "}
                        overlay, and the focus loss and time away are logged.
                      </>
                    ),
                  },
                  {
                    icon: Lock,
                    text: (
                      <>
                        Copy, cut, paste, text selection, drag-and-drop, right-click menus and
                        common screenshot or DevTools shortcuts are blocked. On{" "}
                        <strong>Matrix reasoning</strong> and <strong>Matrigma</strong>, picture
                        grids are also rendered onto a protected canvas rather than inspectable SVG
                        elements.
                      </>
                    ),
                  },
                  {
                    icon: MousePointerClick,
                    text: (
                      <>
                        <strong>Mouse / touch only (disable keyboard shortcuts)</strong> blocks
                        keyboard input during the test to add friction against shortcut tools.
                        Untick it whenever keyboard navigation is needed for accessibility.
                      </>
                    ),
                  },
                  {
                    icon: Maximize2,
                    text: (
                      <>
                        <strong>Request fullscreen mode</strong> enters fullscreen when the test
                        starts and shields the screen if fullscreen is exited to another window or
                        split screen.
                      </>
                    ),
                  },
                  {
                    icon: Camera,
                    text: (
                      <>
                        The browser asks for the camera or microphone as soon as its check is
                        ticked, before the test: its question takes the focus from the page, which
                        during a test would count as leaving it. The camera opens its preview, and
                        the microphone says whether it was allowed, with{" "}
                        <strong>Retry microphone</strong> if not. Should the browser still ask
                        during the test, its first 30 seconds don't count as leaving the window.
                      </>
                    ),
                  },
                ]}
              />
            </Topic>

            <Topic id="aptitude-webcam" title="Local webcam check">
              <StepList
                steps={[
                  {
                    icon: Camera,
                    text: (
                      <>
                        Inside anti-cheat mode, tick <strong>Local webcam check</strong> to have a
                        camera frame checked about every 2 seconds (video only, no audio). Use{" "}
                        <strong>Test camera</strong> before starting to check framing and lighting.
                      </>
                    ),
                  },
                  {
                    icon: Eye,
                    text: (
                      <>
                        Detection runs 100% locally in your browser using MediaPipe — no images are
                        ever uploaded to a server or sent to an external API. Each check looks for a
                        phone, another person, nobody in front of the camera, a head turned sideways
                        or down, and a covered lens: a dark picture, or one of a single colour with
                        no one in it, such as a closed shutter or a sheet of paper. A camera turned
                        off with its shutter or key, or one that froze, sends the very same picture
                        again; that is reported as no picture from the camera.
                      </>
                    ),
                  },
                  {
                    icon: Smartphone,
                    text: (
                      <>
                        A finding is logged once it lasts: a phone or another person seen in two of
                        three checks, nobody in front of the camera or a head turned sideways for
                        about 4 seconds, a covered lens in two checks in a row. A phone in the lap
                        is usually out of the camera's view, so a head kept bent down for about 8
                        seconds or more is logged as possible phone use (it can also be notes). Each
                        is reported once, with a snapshot and how long it lasted, and the candidate
                        sees a notice. The report also tells how long the candidate was away from
                        the camera, and how long it was covered, in all.
                      </>
                    ),
                  },
                  {
                    icon: Clock3,
                    text: (
                      <>
                        On a slow or busy computer the checks run less often, every 6 seconds at
                        most, so the test stays smooth. The integrity report then says so: how far
                        apart the checks were at the slowest, and for how long.
                      </>
                    ),
                  },
                  {
                    icon: EyeOff,
                    text: (
                      <>
                        During the test, a small mirrored preview confirms the camera is active;
                        select <strong>Hide cam</strong> if you find it distracting (monitoring
                        keeps running). Clean frames are discarded immediately in memory.
                      </>
                    ),
                  },
                ]}
              />
            </Topic>

            <Topic id="aptitude-microphone" title="Listening for other voices">
              <StepList
                steps={[
                  {
                    icon: Mic,
                    text: (
                      <>
                        Inside anti-cheat mode, tick <strong>Listen for other voices</strong> to
                        have the browser listen to the microphone during the test. It can be on with
                        or without the webcam check.
                      </>
                    ),
                  },
                  {
                    icon: Eye,
                    text: (
                      <>
                        The sound is looked at on the device, a fraction of a second at a time, and
                        never recorded, kept or sent. Talking is found by its pitch; one person's
                        voice stays within a narrow range, so talking in two clearly different
                        pitches, each heard for a while within a minute, is logged as more than one
                        voice. The candidate sees a notice, and the report lists when it happened,
                        for how long and at what pitches.
                      </>
                    ),
                  },
                  {
                    icon: AlertTriangle,
                    text: (
                      <>
                        A voice from a video, a call on speaker or the radio sounds the same as a
                        person in the room, and two voices very close in pitch may count as one, so
                        ask about a finding before drawing conclusions. How long there was talking
                        in all is shown too, but talking alone does not lower the score: many people
                        read or think aloud.
                      </>
                    ),
                  },
                ]}
              />
            </Topic>

            <Topic id="aptitude-report" title="Integrity report and flagged snapshots">
              <StepList
                steps={[
                  {
                    icon: BarChart3,
                    text: (
                      <>
                        Finishing an anti-cheat session displays an{" "}
                        <strong>Integrity report</strong> with a score out of 100 and a verdict:{" "}
                        <strong>High integrity</strong>, <strong>Review recommended</strong>, or{" "}
                        <strong>Flagged — verify live</strong>, along with counters for focus
                        losses, time away, blocked shortcuts and camera checks.
                      </>
                    ),
                  },
                  {
                    icon: AlertTriangle,
                    text: (
                      <>
                        The report highlights behavioural patterns such as leaving the window just
                        before answering correctly, repeated long motionless pauses (which can
                        indicate reading off a second screen or phone), and rapid guessing. Expand{" "}
                        <strong>Camera checks</strong>, <strong>Event timeline</strong> or{" "}
                        <strong>Per-question timing</strong> for the full breakdown.
                      </>
                    ),
                  },
                  {
                    icon: Camera,
                    text: (
                      <>
                        If any local webcam check was flagged, the{" "}
                        <strong>Flagged snapshots</strong> gallery shows up to 12 compact thumbnails
                        with the timestamp, question number and reason so a reviewer can tell a real
                        concern from a false alarm (for instance low light or a background object).
                        Click any thumbnail to inspect it larger, or select{" "}
                        <strong>Clear snapshots</strong> to wipe them right away — they live only in
                        browser memory and disappear when you leave or reload the page.
                      </>
                    ),
                  },
                  {
                    icon: Copy,
                    text: (
                      <>
                        Select <strong>Copy report</strong> to copy a plain-text summary (including
                        the score, findings and timeline) for your hiring notes. Because no
                        browser-based check can prevent every offline aid, follow up high-stakes
                        hiring tests with a brief 3–5 minute live verification where the candidate
                        talks through two fresh puzzles.
                      </>
                    ),
                  },
                ]}
              />
            </Topic>

            <Topic id="test-packages" title="Test packages for candidates">
              <StepList
                steps={[
                  {
                    icon: ListChecks,
                    text: (
                      <>
                        Open <strong>Aptitude tests</strong> in the side menu; on its{" "}
                        <strong>Test packages</strong> tab select <strong>New</strong>. (The{" "}
                        <strong>Practice tests</strong> tab lets you take each test yourself.) Name
                        the package, choose the position it is for (or none), set the deadline
                        everyone must finish by (or none; a new package suggests a week from today),
                        and choose the tests. A new package starts with every test chosen and every
                        anti-cheat check on; untick what you don't need. For each test set how many
                        questions it has, a time limit or none, and whether anti-cheat is on, with
                        full screen, mouse-only answering, the webcam check and listening for other
                        voices.
                      </>
                    ),
                  },
                  {
                    icon: Link2,
                    text: (
                      <>
                        On the package's page, under <strong>Invite people</strong>, tick the
                        position's candidates or type names and emails. The package's deadline holds
                        for them all. Each person gets a personal link: copy it from the list with
                        the copy icon and send it to them yourself. Talentloom doesn't email the
                        links. They need no account.
                      </>
                    ),
                  },
                  {
                    icon: Lock,
                    text: (
                      <>
                        The link shows the person the package's tests, to take in any order but one
                        at a time. The settings are locked and answers can't be shown. Each test is
                        taken once, in one go: leaving its page before the end asks first, and a
                        test that is left, closed or reloaded is interrupted. It can't be continued
                        or taken again, and the results show it as interrupted. After the deadline,
                        tests can't be started. A test with the webcam check or listening for voices
                        asks for the camera or microphone as its start page opens, and Start waits
                        until they are allowed; a computer with no camera or microphone may still
                        start, and the results say it was missing.
                      </>
                    ),
                  },
                  {
                    icon: BarChart3,
                    text: (
                      <>
                        The list under <strong>People</strong> has a column for each test: the
                        percentage right, or for the personality questionnaire <em>done</em> (or how
                        many statements were answered, if it was ended early), coloured by the
                        test's integrity verdict. Open a name for the score by level or text, the
                        time used, the personality profile, and the integrity report with its
                        findings. Webcam pictures are never saved: only what the checks found.
                      </>
                    ),
                  },
                  {
                    icon: ArrowUpDown,
                    text: (
                      <>
                        Select a column's heading to sort by it, and again to turn the order round:
                        name, Overall, each test, status or deadline. People with nothing in the
                        column come last either way. <strong>Overall</strong> is the mean percentage
                        right over the scored tests a person has taken, each test weighing the same;
                        an interrupted test counts as 0 %, as it can't be taken again. With it are
                        the person's place among the people of the package (#2/5), how many tests
                        are behind them, and the weakest integrity verdict when it isn't high.
                      </>
                    ),
                  },
                  {
                    icon: CheckCircle2,
                    text: (
                      <>
                        When a person has taken all the tests, they see a summary on their link's
                        page: each test's result and time, the personality profile, and the average
                        of the scored tests (counted like Overall). The integrity verdicts and their
                        place aren't shown to them. Nothing is emailed.
                      </>
                    ),
                  },
                  {
                    icon: Users,
                    text: (
                      <>
                        Admins see every package. Others see the packages they made and those for
                        positions they see. Admins and supervisors may make packages; others may
                        make them for positions they see. Select a person's deadline to give them
                        one of their own, and delete a person or a whole package when it is no
                        longer needed.
                      </>
                    ),
                  },
                ]}
              />
            </Topic>
          </Section>

          <Section id="settings" icon={Settings2} title="Settings" blurb="Make Talentloom yours.">
            <StepList
              steps={[
                {
                  icon: Settings2,
                  text: (
                    <>
                      In <strong>Settings</strong>, update your name and{" "}
                      <a href="#skills-add">skills</a> for the organisation you have selected.
                      Settings is available even before you have an organisation.
                    </>
                  ),
                },
                {
                  icon: Building2,
                  text: (
                    <>
                      The <strong>Organisation</strong> panel, for Admins, is where you rename the
                      organisation, give everyone the Admin access right at once with{" "}
                      <strong>Make everyone Admin</strong> (superusers are Admins already; people
                      keep their titles), <a href="#skills-connect">connect organisations</a>, and
                      delete the organisation. People, invites and teams are managed on their own
                      pages — see <a href="#organisations">Organisations & people</a> and{" "}
                      <a href="#teams">Teams</a>.
                    </>
                  ),
                },
                {
                  icon: Sparkles,
                  text: (
                    <>
                      Admins can clear sample candidates and positions without affecting your own
                      data.
                    </>
                  ),
                },
                {
                  icon: Clock3,
                  text: (
                    <>
                      LinkedIn, Indeed, and ATS connections are marked <strong>Coming soon</strong>;
                      CSV import is available now.
                    </>
                  ),
                },
                {
                  icon: LogIn,
                  text: (
                    <>
                      <strong>Sign out</strong> is always in the top-right corner.
                    </>
                  ),
                },
              ]}
            />
          </Section>

          <Section
            id="good-to-know"
            icon={Sparkles}
            title="Good to know"
            blurb="Handy facts before you dive in."
          >
            <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
              <Fact
                icon={ShieldCheck}
                text={
                  <>
                    The public job board, apply pages, survey links, and aptitude tests work without
                    sign-in. Recruiter tools need an organisation; application history needs an
                    account.
                  </>
                }
              />
              <Fact
                icon={Camera}
                text={
                  <>
                    Aptitude webcam checks run entirely on your device in the browser (video only,
                    no audio). Images are never uploaded or saved on a server, and flagged snapshots
                    clear as soon as you leave the results page. The optional microphone check
                    listens on the device too and records no sound.
                  </>
                }
              />
              <Fact
                icon={Smartphone}
                text={
                  <>
                    Candidate flow drag-and-drop is designed for desktop. On touch devices, use the
                    stage selector on the candidate record.
                  </>
                }
              />
              <Fact
                icon={FileText}
                text={
                  <>
                    Candidate files accept PDF, DOC, and DOCX up to 10 MB. Secure file links expire
                    after one hour.
                  </>
                }
              />
              <Fact
                icon={ShieldCheck}
                text={
                  <>
                    Each organisation's data is kept separate and protected by row-level security.
                  </>
                }
              />
              <Fact
                icon={RefreshCw}
                text={
                  <>
                    When a new version of Talentloom is published, a bar at the bottom offers{" "}
                    <strong>Reload</strong> — it never reloads by itself, so nothing you're typing
                    is lost. If a page can't load right after an update, it retries on its own.
                  </>
                }
              />
              <Fact
                icon={Layers}
                text={
                  <>
                    Pages with tabs, such as Skills, Org chart & teams, Work and vacations and
                    Compensation, open on the tab you used last in this browser.
                  </>
                }
              />
              <Fact
                icon={Sparkles}
                text={
                  <>
                    Now and then a cat or a pig peeks up from the bottom of the page for a few
                    seconds. Click to send them off. If you prefer reduced motion, they fade in
                    instead.
                  </>
                }
              />
            </ul>
          </Section>
        </div>
      </article>
    </MarketingShell>
  );
}
