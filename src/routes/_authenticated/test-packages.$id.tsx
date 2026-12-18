import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Fragment, useEffect, useState } from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  ArrowUpDown,
  ChevronDown,
  ChevronRight,
  Copy,
  Mail,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/app-client";
import { useOrg } from "@/lib/org";
import { clock } from "@/components/aptitude/timing";
import {
  TESTS,
  effectiveDeadline,
  minutesLabel,
  personOverall,
  ranks,
  testSortValue,
  testStatus,
  type PersonOverall,
  type PackageTest,
} from "@/lib/assessments";
import {
  addInvites,
  deleteInvite,
  deletePackage,
  fetchPackage,
  inviteLink,
  packageKey,
  packagesKey,
  savePackage,
  updateInviteDeadline,
  usePositions,
  type PackageInvite,
  type PackageResult,
} from "@/lib/assessmentsData";
import { sendAssessmentEmails, settleAssessmentPackage } from "@/lib/assessments.functions";
import { PackageEditor } from "@/components/assessments/PackageEditor";
import {
  formatDeadline,
  fromLocalInput,
  toLocalInput,
} from "@/components/assessments/deadlineInput";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export const Route = createFileRoute("/_authenticated/test-packages/$id")({
  head: () => ({ meta: [{ title: "Test package — Talentloom" }] }),
  component: PackagePage,
});

const INPUT = "rounded-xl border border-input bg-white/70 px-3 py-2 text-sm dark:bg-background";

const timeZone = () => {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone;
  } catch {
    return undefined;
  }
};

const formatTime = (iso: string) =>
  new Intl.DateTimeFormat(undefined, {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));

const VERDICT_CLASS = {
  high: "bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-950 dark:text-emerald-200",
  medium: "bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-950 dark:text-amber-200",
  low: "bg-rose-100 text-rose-800 border-rose-300 dark:bg-rose-950 dark:text-rose-200",
} as const;

function PackagePage() {
  const { id } = Route.useParams();
  const { orgId } = useOrg();
  const qc = useQueryClient();
  const navigate = useNavigate();
  const q = useQuery({ queryKey: packageKey(id), queryFn: () => fetchPackage(id) });
  const positions = usePositions(orgId);
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const refresh = () => qc.invalidateQueries({ queryKey: packageKey(id) });
  // People who left their last test and never came back are completed (and
  // their report sent) here, so the list doesn't wait on them.
  useEffect(() => {
    let live = true;
    settleAssessmentPackage({ data: { packageId: id } })
      .then((r) => {
        if (live && r.completed > 0) void qc.invalidateQueries({ queryKey: packageKey(id) });
      })
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, [id, qc]);

  if (q.isLoading) return <p className="text-sm text-muted-foreground">Loading…</p>;
  if (q.error) return <p className="text-sm text-destructive">{(q.error as Error).message}</p>;
  const pkg = q.data?.pkg;
  if (!pkg) {
    return (
      <div>
        <BackLink />
        <p className="mt-6 text-sm text-muted-foreground">
          This package doesn't exist, or you can't see it.
        </p>
      </div>
    );
  }
  const position = (positions.data ?? []).find((p) => p.id === pkg.requisition_id);

  return (
    <div className="space-y-6">
      <div>
        <BackLink />
        <div className="mt-3 flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h1 className="font-display text-2xl font-bold sm:text-3xl">{pkg.name}</h1>
            <p className="text-sm text-muted-foreground">
              {position ? `For ${position.title}` : "No position"}
              {" · "}
              {pkg.deadline ? (
                <span
                  className={
                    new Date(pkg.deadline).getTime() < Date.now()
                      ? "text-rose-700 dark:text-rose-300"
                      : undefined
                  }
                >
                  Deadline {formatDeadline(pkg.deadline)}
                </span>
              ) : (
                "No deadline"
              )}
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setEditing(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-border px-3 py-2 text-sm"
            >
              <Pencil className="h-4 w-4" /> Edit
            </button>
            <button
              onClick={() => setDeleting(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-border px-3 py-2 text-sm text-destructive"
            >
              <Trash2 className="h-4 w-4" /> Delete
            </button>
          </div>
        </div>
      </div>

      <section className="glass rounded-2xl p-5">
        <h2 className="font-display text-lg font-semibold">Tests</h2>
        <ul className="mt-3 divide-y divide-border">
          {pkg.tests.map((t, i) => (
            <li
              key={i}
              className="flex flex-wrap items-baseline justify-between gap-2 py-2 text-sm"
            >
              <span className="font-medium">
                {i + 1}. {TESTS[t.test].name}
              </span>
              <span className="text-muted-foreground">{testFacts(t)}</span>
            </li>
          ))}
        </ul>
      </section>

      <InviteForm pkg={pkg} invited={q.data!.invites} onDone={() => void refresh()} />

      <People
        pkg={pkg}
        tests={pkg.tests}
        invites={q.data!.invites}
        results={q.data!.results}
        onChange={() => void refresh()}
      />

      {editing && orgId && (
        <PackageEditor
          open={editing}
          onOpenChange={setEditing}
          initial={{
            id: pkg.id,
            name: pkg.name,
            requisitionId: pkg.requisition_id,
            tests: pkg.tests,
            deadline: pkg.deadline,
          }}
          positions={positions.data ?? []}
          testsLocked={q.data!.invites.length > 0}
          onSave={async (draft) => {
            await savePackage({ orgId, ...draft });
            await refresh();
            await qc.invalidateQueries({ queryKey: packagesKey(orgId) });
            toast.success("Test package saved");
          }}
        />
      )}

      <AlertDialog open={deleting} onOpenChange={setDeleting}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {pkg.name}?</AlertDialogTitle>
            <AlertDialogDescription>
              The package, its {q.data!.invites.length} personal links and all their results are
              deleted for good. The links stop working.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={async () => {
                try {
                  await deletePackage(pkg.id);
                  await qc.invalidateQueries({ queryKey: packagesKey(orgId) });
                  toast.success("Test package deleted");
                  void navigate({ to: "/test-packages" });
                } catch (e) {
                  toast.error((e as Error).message);
                }
              }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function BackLink() {
  return (
    <Link
      to="/test-packages"
      className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
    >
      <ArrowLeft className="h-4 w-4" /> Test packages
    </Link>
  );
}

function testFacts(t: PackageTest) {
  const info = TESTS[t.test];
  const watch = t.integrity.enabled
    ? [
        "anti-cheat",
        t.integrity.cameraMonitoring ? "webcam" : null,
        t.integrity.microphoneMonitoring ? "microphone" : null,
      ]
        .filter(Boolean)
        .join(", ")
    : "no anti-cheat";
  return `${t.count} ${info.unit} · ${info.timed ? minutesLabel(t.minutes) : "no time limit"} · ${watch}`;
}

/* ---------- Inviting people ---------- */

type Row = { name: string; email: string };

function InviteForm({
  pkg,
  invited,
  onDone,
}: {
  pkg: { id: string; org_id: string; requisition_id: string | null; deadline: string | null };
  invited: PackageInvite[];
  onDone: () => void;
}) {
  const [rows, setRows] = useState<Row[]>([{ name: "", email: "" }]);
  const [picked, setPicked] = useState<Set<string>>(() => new Set());
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState(true);
  const [sending, setSending] = useState(false);

  const candidates = useQuery({
    queryKey: ["package-candidates", pkg.requisition_id],
    enabled: !!pkg.requisition_id,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("candidates")
        .select("id, name, email")
        .eq("requisition_id", pkg.requisition_id!)
        .order("name");
      if (error) throw error;
      return (data ?? []) as { id: string; name: string; email: string | null }[];
    },
  });
  const already = new Set(invited.map((i) => i.candidate_id).filter(Boolean));
  const open = (candidates.data ?? []).filter((c) => !already.has(c.id));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const people = [
      ...open
        .filter((c) => picked.has(c.id))
        .map((c) => ({ name: c.name, email: c.email, candidateId: c.id })),
      ...rows
        .filter((r) => r.name.trim() || r.email.trim())
        .map((r) => ({
          name: r.name.trim() || r.email.trim(),
          email: r.email.trim() || null,
          candidateId: null,
        })),
    ];
    if (!people.length) {
      toast.error("Choose candidates or type a name and email.");
      return;
    }
    const bad = people.find((p) => p.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.email));
    if (bad) {
      toast.error(`${bad.email} doesn't look like an email address.`);
      return;
    }
    if (pkg.deadline && new Date(pkg.deadline).getTime() < Date.now()) {
      toast.error("The package's deadline has passed. Set a new one with Edit first.");
      return;
    }
    setSending(true);
    try {
      const made = await addInvites(pkg, people);
      const withEmail = made.filter((i) => i.email);
      if (email && withEmail.length) {
        const res = await sendAssessmentEmails({
          data: {
            inviteIds: withEmail.map((i) => i.id),
            kind: "invite",
            timeZone: timeZone(),
            message: message.trim() || undefined,
          },
        });
        if (res.failed) toast.error(`${res.failed} emails weren't sent: ${res.error ?? ""}`);
        else toast.success(`${made.length} invited, ${res.sent} emails sent`);
      } else {
        toast.success(`${made.length} invited. Copy their links from the list below.`);
      }
      setRows([{ name: "", email: "" }]);
      setPicked(new Set());
      setMessage("");
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setSending(false);
      onDone();
    }
  };

  return (
    <section className="glass rounded-2xl p-5">
      <h2 className="font-display text-lg font-semibold">Invite people</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Each person gets a personal link to the tests. They need no account.
      </p>
      <form onSubmit={submit} className="mt-4 space-y-4">
        {pkg.requisition_id && (
          <fieldset>
            <legend className="mb-1 text-xs font-medium text-muted-foreground">
              Candidates of the position
            </legend>
            {candidates.isLoading ? (
              <p className="text-sm text-muted-foreground">Loading…</p>
            ) : open.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                {(candidates.data ?? []).length
                  ? "All the position's candidates have been invited."
                  : "The position has no candidates yet."}
              </p>
            ) : (
              <>
                <label className="mb-1 flex items-center gap-2 text-sm font-medium">
                  <input
                    type="checkbox"
                    checked={open.every((c) => picked.has(c.id))}
                    onChange={(e) =>
                      setPicked(e.target.checked ? new Set(open.map((c) => c.id)) : new Set())
                    }
                  />
                  All ({open.length})
                </label>
                <ul className="grid gap-1 sm:grid-cols-2">
                  {open.map((c) => (
                    <li key={c.id}>
                      <label className="flex items-center gap-2 text-sm">
                        <input
                          type="checkbox"
                          checked={picked.has(c.id)}
                          onChange={(e) => {
                            const next = new Set(picked);
                            if (e.target.checked) next.add(c.id);
                            else next.delete(c.id);
                            setPicked(next);
                          }}
                        />
                        <span className="truncate">
                          {c.name}
                          <span className="text-muted-foreground">
                            {c.email ? ` · ${c.email}` : " · no email"}
                          </span>
                        </span>
                      </label>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </fieldset>
        )}

        <fieldset>
          <legend className="mb-1 text-xs font-medium text-muted-foreground">
            {pkg.requisition_id ? "Other people" : "People"}
          </legend>
          <div className="space-y-2">
            {rows.map((r, i) => (
              <div key={i} className="flex gap-2">
                <input
                  value={r.name}
                  onChange={(e) =>
                    setRows(rows.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)))
                  }
                  placeholder="Name"
                  aria-label={`Person ${i + 1}: name`}
                  className={`min-w-0 flex-1 ${INPUT}`}
                />
                <input
                  type="email"
                  value={r.email}
                  onChange={(e) =>
                    setRows(rows.map((x, j) => (j === i ? { ...x, email: e.target.value } : x)))
                  }
                  placeholder="Email"
                  aria-label={`Person ${i + 1}: email`}
                  className={`min-w-0 flex-[1.3] ${INPUT}`}
                />
                {rows.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setRows(rows.filter((_, j) => j !== i))}
                    className="rounded-lg p-2 text-muted-foreground hover:bg-muted"
                    aria-label={`Remove person ${i + 1}`}
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
            ))}
            <button
              type="button"
              onClick={() => setRows([...rows, { name: "", email: "" }])}
              className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
            >
              <Plus className="h-4 w-4" /> Add a person
            </button>
          </div>
        </fieldset>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <span className="mb-1 block text-xs font-medium text-muted-foreground">Deadline</span>
            <p className="text-sm">{pkg.deadline ? formatDeadline(pkg.deadline) : "No deadline"}</p>
            <span className="mt-1 block text-xs text-muted-foreground">
              The package's deadline, set with Edit. After it, tests can't be started. Select a
              person's deadline in the list below to give them one of their own.
            </span>
          </div>
          <div>
            <label className="flex items-center gap-2 text-sm font-medium">
              <input type="checkbox" checked={email} onChange={(e) => setEmail(e.target.checked)} />
              Send the links by email
            </label>
            {email && (
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="A note in the email (optional)"
                rows={3}
                maxLength={2000}
                className={`mt-2 w-full ${INPUT}`}
              />
            )}
          </div>
        </div>
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={sending}
            className="btn-teal rounded-xl px-4 py-2 text-sm font-semibold"
          >
            {sending ? "Inviting…" : email ? "Invite and email" : "Invite"}
          </button>
        </div>
      </form>
    </section>
  );
}

/* ---------- People and their results ---------- */

function statusOf(
  inv: PackageInvite,
  deadline: string | null,
  results: PackageResult[],
  tests: number,
) {
  const done = results.filter((r) => r.finished_at).length;
  const interrupted = results.filter((r) => testStatus(r) === "interrupted").length;
  const left = interrupted ? `, ${interrupted} interrupted` : "";
  if (inv.completed_at)
    return {
      label: inv.report_sent_at
        ? `Done · report emailed ${formatTime(inv.report_sent_at)}`
        : "Done",
      tone: "text-emerald-700 dark:text-emerald-400",
    };
  const expired = deadline && new Date(deadline).getTime() < Date.now();
  if (expired)
    return { label: `Deadline passed · ${done}/${tests} done${left}`, tone: "text-rose-700" };
  if (results.length)
    return { label: `In progress · ${done}/${tests} done${left}`, tone: "text-amber-700" };
  if (inv.opened_at) return { label: "Opened", tone: "text-foreground/80" };
  return { label: inv.emailed_at ? "Emailed" : "Not opened", tone: "text-muted-foreground" };
}

function People({
  pkg,
  tests,
  invites,
  results,
  onChange,
}: {
  pkg: { deadline: string | null };
  tests: PackageTest[];
  invites: PackageInvite[];
  results: PackageResult[];
  onChange: () => void;
}) {
  const [open, setOpen] = useState<Set<string>>(() => new Set());
  const [removing, setRemoving] = useState<PackageInvite | null>(null);
  const [dating, setDating] = useState<PackageInvite | null>(null);
  const [sort, setSort] = useState<Sort | null>(null);

  const now = Date.now();
  const rows = invites.map((inv) => {
    const mine = results.filter((r) => r.invite_id === inv.id);
    const deadline = effectiveDeadline(inv, pkg);
    return {
      inv,
      mine,
      deadline,
      status: statusOf(inv, deadline, mine, tests.length),
      overall: personOverall(tests, mine, now),
    };
  });
  const place = ranks(new Map(rows.map((r) => [r.inv.id, r.overall.percent])));
  const ranked = place.size;
  const valueOf = (row: (typeof rows)[number], key: SortKey): number | string | null => {
    if (key === "name") return row.inv.name.toLocaleLowerCase();
    if (key === "status") return progressValue(row.inv, row.mine, now);
    if (key === "deadline") return row.deadline ? new Date(row.deadline).getTime() : null;
    if (key === "overall") return row.overall.percent;
    return testSortValue(
      row.mine.find((r) => r.item_index === key),
      now,
    );
  };
  const sorted = sort
    ? [...rows].sort((a, b) => compare(valueOf(a, sort.key), valueOf(b, sort.key), sort.dir))
    : rows;
  const sortBy = (key: SortKey) =>
    setSort(
      sort?.key === key
        ? { key, dir: sort.dir === "asc" ? "desc" : "asc" }
        : // Names and deadlines from the first, results and progress from the best.
          { key, dir: key === "name" || key === "deadline" ? "asc" : "desc" },
    );
  const header = (key: SortKey, label: React.ReactNode, title?: string) => (
    <SortHeader
      key={String(key)}
      label={label}
      title={title}
      sort={sort}
      sortKey={key}
      onSort={sortBy}
    />
  );

  const copy = async (inv: PackageInvite) => {
    try {
      await navigator.clipboard.writeText(inviteLink(inv.token));
      toast.success(`${inv.name}'s link copied`);
    } catch {
      toast.error("The link couldn't be copied");
    }
  };
  const remind = async (inv: PackageInvite) => {
    try {
      const res = await sendAssessmentEmails({
        data: {
          inviteIds: [inv.id],
          kind: inv.emailed_at ? "reminder" : "invite",
          timeZone: timeZone(),
        },
      });
      if (res.sent) toast.success(`Email sent to ${inv.email}`);
      else toast.error(res.error ?? "No email was sent");
      onChange();
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  return (
    <section className="glass rounded-2xl p-5">
      <h2 className="font-display text-lg font-semibold">People ({invites.length})</h2>
      {invites.length === 0 ? (
        <p className="mt-2 text-sm text-muted-foreground">Nobody has been invited yet.</p>
      ) : (
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs text-muted-foreground">
                {header("name", "Name")}
                {header(
                  "overall",
                  "Overall",
                  "The mean percentage right over the scored tests taken, each test weighing the same; an interrupted test counts as 0 %. The place is among the people here.",
                )}
                {tests.map((t, i) =>
                  header(
                    i,
                    TESTS[t.test].name.split(" ")[0],
                    TESTS[t.test].scored
                      ? `${TESTS[t.test].name}: percentage right`
                      : `${TESTS[t.test].name}: statements answered`,
                  ),
                )}
                {header("status", "Status")}
                {header("deadline", "Deadline")}
                <th className="py-2 font-medium">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {sorted.map(({ inv, mine, deadline, status, overall }) => {
                const expanded = open.has(inv.id);
                const toggle = () => {
                  const next = new Set(open);
                  if (expanded) next.delete(inv.id);
                  else next.add(inv.id);
                  setOpen(next);
                };
                return (
                  <Fragment key={inv.id}>
                    <tr className="border-b border-border/60 align-top">
                      <td className="py-2 pr-3">
                        <button
                          type="button"
                          onClick={toggle}
                          className="inline-flex items-start gap-1 text-left font-medium hover:underline"
                          aria-expanded={expanded}
                        >
                          {expanded ? (
                            <ChevronDown className="mt-0.5 h-4 w-4 shrink-0" />
                          ) : (
                            <ChevronRight className="mt-0.5 h-4 w-4 shrink-0" />
                          )}
                          <span>
                            {inv.name}
                            {inv.email && (
                              <span className="block text-xs font-normal text-muted-foreground">
                                {inv.email}
                              </span>
                            )}
                          </span>
                        </button>
                      </td>
                      <td className="py-2 pr-3 whitespace-nowrap">
                        <OverallCell
                          overall={overall}
                          place={place.get(inv.id) ?? null}
                          of={ranked}
                        />
                      </td>
                      {tests.map((t, i) => (
                        <td key={i} className="py-2 pr-2 whitespace-nowrap">
                          <ResultChip test={t} result={mine.find((r) => r.item_index === i)} />
                        </td>
                      ))}
                      <td className={`py-2 pr-3 ${status.tone}`}>{status.label}</td>
                      <td className="py-2 pr-3 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => setDating(inv)}
                          className="hover:underline"
                          title={
                            inv.deadline
                              ? "Their own deadline: select to change it"
                              : "The package's deadline: select to give them one of their own"
                          }
                        >
                          {deadline ? formatTime(deadline) : "None"}
                          {inv.deadline && pkg.deadline !== inv.deadline && (
                            <span className="ml-1 text-xs text-muted-foreground">(own)</span>
                          )}
                        </button>
                      </td>
                      <td className="py-2">
                        <div className="flex justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => void copy(inv)}
                            className="rounded-lg p-1.5 hover:bg-muted"
                            aria-label={`Copy ${inv.name}'s link`}
                            title="Copy the personal link"
                          >
                            <Copy className="h-4 w-4" />
                          </button>
                          {inv.email && !inv.completed_at && (
                            <button
                              type="button"
                              onClick={() => void remind(inv)}
                              className="rounded-lg p-1.5 hover:bg-muted"
                              aria-label={`Email ${inv.name}`}
                              title={inv.emailed_at ? "Send a reminder" : "Send the link by email"}
                            >
                              <Mail className="h-4 w-4" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setRemoving(inv)}
                            className="rounded-lg p-1.5 text-destructive hover:bg-muted"
                            aria-label={`Remove ${inv.name}`}
                            title="Remove"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                    {expanded && (
                      <tr className="border-b border-border/60">
                        <td colSpan={5 + tests.length} className="py-3">
                          <ResultDetails tests={tests} results={mine} />
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <AlertDialog open={!!removing} onOpenChange={(v) => !v && setRemoving(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove {removing?.name}?</AlertDialogTitle>
            <AlertDialogDescription>
              Their personal link stops working, and their results are deleted for good.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={async () => {
                if (!removing) return;
                try {
                  await deleteInvite(removing.id);
                  toast.success(`${removing.name} removed`);
                  onChange();
                } catch (e) {
                  toast.error((e as Error).message);
                }
              }}
            >
              Remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {dating && (
        <DeadlineDialog
          invite={dating}
          packageDeadline={pkg.deadline}
          onClose={() => setDating(null)}
          onSaved={() => {
            setDating(null);
            onChange();
          }}
        />
      )}
    </section>
  );
}

function DeadlineDialog({
  invite,
  packageDeadline,
  onClose,
  onSaved,
}: {
  invite: PackageInvite;
  packageDeadline: string | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [value, setValue] = useState(toLocalInput(invite.deadline));
  return (
    <AlertDialog open onOpenChange={(v) => !v && onClose()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Deadline for {invite.name}</AlertDialogTitle>
          <AlertDialogDescription>
            Until then the tests can be started. Leave empty to follow the package's deadline (
            {packageDeadline ? formatDeadline(packageDeadline) : "none"}).
          </AlertDialogDescription>
        </AlertDialogHeader>
        <input
          type="datetime-local"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          className={`w-full ${INPUT}`}
        />
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={async () => {
              try {
                await updateInviteDeadline(invite.id, fromLocalInput(value));
                toast.success("Deadline changed");
                onSaved();
              } catch (e) {
                toast.error((e as Error).message);
              }
            }}
          >
            Save
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

const pct = (score: number, total: number) => (total ? Math.round((100 * score) / total) : 0);

/** A test's chip: its score, or how far it got, coloured by its integrity verdict. */
function ResultChip({ test, result: r }: { test: PackageTest; result: PackageResult | undefined }) {
  const status = testStatus(r);
  const total = r?.total ?? 0;
  const label = !r
    ? "—"
    : status === "interrupted"
      ? "interrupted"
      : status === "running"
        ? "in progress"
        : r.score !== null
          ? `${pct(r.score, total)} %`
          : (r.answered ?? 0) < total
            ? `${r.answered}/${total}`
            : "done";
  const verdict = r?.integrity?.verdict;
  return (
    <span
      title={
        r?.integrity
          ? `${TESTS[test.test].name} · integrity ${r.integrity.score}/100, ${r.integrity.verdictLabel}`
          : TESTS[test.test].name
      }
      className={`rounded-full border px-2 py-0.5 text-xs tabular-nums ${
        verdict ? VERDICT_CLASS[verdict] : "border-border bg-muted text-foreground/80"
      }`}
    >
      {label}
    </span>
  );
}

/** A person's overall percentage, their place among the people, and how many tests are behind them. */
function OverallCell({
  overall,
  place,
  of,
}: {
  overall: PersonOverall;
  place: number | null;
  of: number;
}) {
  if (overall.percent === null) {
    return (
      <span className="text-muted-foreground">
        —
        <span className="block text-xs">
          {overall.done}/{overall.total} tests
        </span>
      </span>
    );
  }
  return (
    <div>
      <span className="text-base font-semibold tabular-nums">{overall.percent} %</span>
      {place !== null && of > 1 && (
        <span className="ml-1.5 text-xs text-muted-foreground" title={`Place ${place} of ${of}`}>
          #{place}/{of}
        </span>
      )}
      <span className="block text-xs text-muted-foreground">
        {overall.done}/{overall.total} tests
        {overall.interrupted > 0 && ` · ${overall.interrupted} interrupted`}
      </span>
      {overall.worstVerdict && overall.worstVerdict !== "high" && (
        <span
          className={`mt-1 inline-block rounded-full border px-1.5 py-px text-[0.7rem] ${
            VERDICT_CLASS[overall.worstVerdict]
          }`}
          title="The weakest integrity verdict of the tests"
        >
          Integrity {overall.worstVerdict}
        </span>
      )}
    </div>
  );
}

/* ---------- Sorting the people ---------- */

/** A column: a test by its place in the package, or one of the others. */
type SortKey = "name" | "overall" | "status" | "deadline" | number;
type Sort = { key: SortKey; dir: "asc" | "desc" };

/** How far a person has got, as a number: higher is further. */
function progressValue(inv: PackageInvite, results: PackageResult[], now: number): number {
  if (inv.completed_at) return 100;
  const behind = results.filter((r) => {
    const s = testStatus(r, now);
    return s === "done" || s === "interrupted";
  }).length;
  return behind + (results.length ? 0.5 : inv.opened_at ? 0.2 : inv.emailed_at ? 0.1 : 0);
}

/** Missing values always come last, whichever way the column is sorted. */
function compare(a: number | string | null, b: number | string | null, dir: "asc" | "desc") {
  if (a === null || b === null) return a === b ? 0 : a === null ? 1 : -1;
  const d =
    typeof a === "string" && typeof b === "string" ? a.localeCompare(b) : Number(a) - Number(b);
  return dir === "asc" ? d : -d;
}

function SortHeader({
  label,
  title,
  sort,
  sortKey,
  onSort,
}: {
  label: React.ReactNode;
  title?: string;
  sort: Sort | null;
  sortKey: SortKey;
  onSort: (key: SortKey) => void;
}) {
  const active = sort?.key === sortKey;
  const Icon = !active ? ArrowUpDown : sort.dir === "asc" ? ArrowUp : ArrowDown;
  return (
    <th
      className="py-2 pr-3 font-medium whitespace-nowrap"
      aria-sort={!active ? "none" : sort.dir === "asc" ? "ascending" : "descending"}
    >
      <button
        type="button"
        onClick={() => onSort(sortKey)}
        title={title}
        className={`inline-flex items-center gap-1 hover:text-foreground ${
          active ? "text-foreground" : ""
        }`}
      >
        {label}
        <Icon className={`h-3 w-3 ${active ? "" : "opacity-40"}`} aria-hidden />
      </button>
    </th>
  );
}

type ByGroup = { group: string; right: number; total: number }[];
type Trait = { trait: string; name: string; score: number | null; inconsistent: boolean };

function ResultDetails({ tests, results }: { tests: PackageTest[]; results: PackageResult[] }) {
  return (
    <ul className="space-y-4 pl-5">
      {tests.map((t, i) => {
        const r = results.find((x) => x.item_index === i);
        const info = TESTS[t.test];
        return (
          <li key={i}>
            <h3 className="font-semibold">{info.name}</h3>
            {!r ? (
              <p className="text-muted-foreground">Not started.</p>
            ) : !r.finished_at ? (
              testStatus(r) === "interrupted" ? (
                <p className="text-rose-700">
                  Interrupted: started {formatTime(r.started_at)} and left before the end
                  {r.attempts > 1 ? ` (started ${r.attempts} times)` : ""}. No answers were saved,
                  and the test can't be taken again.
                </p>
              ) : (
                <p className="text-muted-foreground">
                  In progress: started {formatTime(r.started_at)}.
                </p>
              )
            ) : (
              <div className="mt-1 space-y-2">
                <p>
                  {r.score !== null
                    ? `${r.score} of ${r.total} right (${pct(r.score, r.total ?? 0)} %)`
                    : `${r.answered} of ${r.total} ${info.unit} answered`}
                  {" · "}
                  {clock(r.used_ms ?? 0)}
                  {r.config.minutes !== null ? ` of ${r.config.minutes}:00` : ""}
                  {r.out_of_time ? " · time ran out" : ""}
                  {r.score !== null && r.answered !== null && r.answered < (r.total ?? 0)
                    ? ` · ${(r.total ?? 0) - r.answered} unanswered`
                    : ""}
                  {r.attempts > 1 ? ` · started ${r.attempts} times` : ""}
                  {" · finished "}
                  {formatTime(r.finished_at)}
                </p>
                {Array.isArray(r.details?.["byGroup"]) && (
                  <p className="text-muted-foreground">
                    {(r.details!["byGroup"] as ByGroup)
                      .map((g) => `${g.group} ${g.right}/${g.total}`)
                      .join(" · ")}
                  </p>
                )}
                {Array.isArray(r.details?.["traits"]) && (
                  <ul className="grid gap-1 sm:grid-cols-2">
                    {(r.details!["traits"] as Trait[]).map((tr) => (
                      <li key={tr.trait} className="flex items-center gap-2">
                        <span className="w-40 shrink-0">{tr.name}</span>
                        <span className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                          <span
                            className="block h-full rounded-full bg-primary"
                            style={{ width: `${tr.score ?? 0}%` }}
                          />
                        </span>
                        <span className="w-16 text-right tabular-nums text-muted-foreground">
                          {tr.score === null ? "—" : tr.score}
                          {tr.inconsistent ? " ?" : ""}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
                {r.integrity ? (
                  <div className="rounded-xl border border-border p-3">
                    <p>
                      <span
                        className={`mr-2 rounded-full border px-2 py-0.5 text-xs font-semibold ${
                          VERDICT_CLASS[r.integrity.verdict]
                        }`}
                      >
                        Integrity {r.integrity.score}/100 · {r.integrity.verdictLabel}
                      </span>
                      <span className="text-muted-foreground">{r.integrity.summary}</span>
                    </p>
                    {r.integrity.flags.length > 0 && (
                      <ul className="mt-2 list-disc space-y-1 pl-5">
                        {r.integrity.flags.map((f) => (
                          <li key={f.id}>
                            <span className="font-medium">{f.title}</span>
                            <span className="text-muted-foreground"> — {f.detail}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                    {r.integrity.cameraFindings.length > 0 && (
                      <details className="mt-2">
                        <summary className="cursor-pointer text-xs font-medium">
                          Webcam findings ({r.integrity.cameraFindings.length})
                        </summary>
                        <ul className="mt-1 space-y-0.5 text-xs text-muted-foreground">
                          {r.integrity.cameraFindings.map((c, k) => (
                            <li key={k}>
                              {clock(c.atMs)} · {c.question} · {c.reason}
                            </li>
                          ))}
                        </ul>
                      </details>
                    )}
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground">Taken without anti-cheat.</p>
                )}
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
