import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { ArrowRight, ClipboardCheck, Plus } from "lucide-react";
import { toast } from "sonner";
import { useOrg } from "@/lib/org";
import { useAccess } from "@/lib/access";
import { TEST_KEYS, TESTS, defaultPackageTest } from "@/lib/assessments";
import { fetchPackages, packagesKey, savePackage, usePositions } from "@/lib/assessmentsData";
import { PackageEditor } from "@/components/assessments/PackageEditor";
import { formatDeadline, fromLocalInput, inAWeek } from "@/components/assessments/deadlineInput";
import { PRACTICE_TESTS } from "@/components/aptitude/practiceTests";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

/** The Aptitude tests page's tabs: the organisation's test packages, and the tests themselves. */
type Tab = "packages" | "practice";

export const Route = createFileRoute("/_authenticated/test-packages/")({
  head: () => ({ meta: [{ title: "Aptitude tests — Talentloom" }] }),
  validateSearch: (search: Record<string, unknown>): { tab?: Tab } =>
    search.tab === "practice" ? { tab: "practice" } : {},
  component: AptitudeTestsPage,
});

function AptitudeTestsPage() {
  const { tab = "packages" } = Route.useSearch();
  const navigate = useNavigate({ from: Route.fullPath });
  const chooseTab = (next: string) =>
    void navigate({ search: next === "practice" ? { tab: "practice" } : {}, replace: true });
  return (
    <div className="space-y-4">
      <div className="min-w-0">
        <h1 className="font-display text-2xl font-bold sm:text-3xl">Aptitude tests</h1>
        <p className="text-sm text-muted-foreground">
          Send candidates the tests in a package by personal link, or try the tests yourself.
        </p>
      </div>
      <Tabs value={tab} onValueChange={chooseTab}>
        <TabsList className="flex-wrap">
          <TabsTrigger value="packages">Test packages</TabsTrigger>
          <TabsTrigger value="practice">Practice tests</TabsTrigger>
        </TabsList>
        <TabsContent value="packages">
          <TestPackages />
        </TabsContent>
        <TabsContent value="practice">
          <PracticeTests />
        </TabsContent>
      </Tabs>
    </div>
  );
}

/** The tests as anyone can take them, to try one before putting it in a package. */
function PracticeTests() {
  return (
    <div>
      <p className="text-sm text-muted-foreground">
        Take a test the way a candidate sees it. Practice runs are free, need no sign-in and are
        saved nowhere; to send tests to candidates, put them in a test package.
      </p>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {PRACTICE_TESTS.filter((t) => t.to).map((t) => (
          <li key={t.name} className="glass flex flex-col rounded-2xl p-5">
            <h3 className="font-display text-lg font-semibold">{t.name}</h3>
            {t.text && <p className="mt-1.5 text-sm text-foreground/80">{t.text}</p>}
            {t.facts && (
              <ul className="mt-3 flex flex-wrap gap-1.5 text-xs">
                {t.facts.map((f) => (
                  <li
                    key={f}
                    className="rounded-full border border-border bg-muted px-2 py-1 text-foreground/80"
                  >
                    {f}
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-auto pt-4">
              <Link
                to={t.to!}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
              >
                Try it <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function TestPackages() {
  const { orgId } = useOrg();
  const access = useAccess();
  const qc = useQueryClient();
  const navigate = useNavigate();
  const [creating, setCreating] = useState(false);
  const packages = useQuery({
    queryKey: packagesKey(orgId),
    enabled: !!orgId,
    queryFn: () => fetchPackages(orgId!),
  });
  const positions = usePositions(orgId);
  const titleOf = (id: string | null) =>
    id ? (positions.data ?? []).find((p) => p.id === id)?.title : undefined;
  // Admins and supervisors make packages; others for the positions they see.
  const canMake = access.canOpenPositions || (positions.data ?? []).length > 0;

  return (
    <div>
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 sm:flex sm:justify-between">
        <p className="min-w-0 text-sm text-muted-foreground">
          Choose aptitude tests for a position and send each candidate a personal link.
        </p>
        {canMake && (
          <button
            onClick={() => setCreating(true)}
            className="btn-teal inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold"
          >
            <Plus className="h-4 w-4" /> New
          </button>
        )}
      </div>

      {packages.error && (
        <p className="mt-4 text-sm text-destructive">{(packages.error as Error).message}</p>
      )}

      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {(packages.data ?? []).map((p) => (
          <Link
            key={p.id}
            to="/test-packages/$id"
            params={{ id: p.id }}
            className="glass block rounded-2xl p-5 transition hover:brightness-105"
          >
            <h3 className="font-display truncate text-lg font-semibold">{p.name}</h3>
            <p className="mt-0.5 truncate text-xs text-muted-foreground">
              {titleOf(p.requisition_id) ?? "No position"}
            </p>
            <p className="mt-3 text-sm text-foreground/80">
              {p.tests.map((t) => TESTS[t.test]?.name ?? t.test).join(" · ")}
            </p>
            <div className="mt-3 flex flex-wrap gap-2 text-xs">
              <span className="rounded-full border border-border bg-muted px-2 py-1 text-foreground/80">
                {p.counts.invited} invited
              </span>
              <span className="rounded-full border border-border bg-muted px-2 py-1 text-foreground/80">
                {p.counts.done} done
              </span>
              {p.deadline && (
                <span
                  className={`rounded-full border border-border bg-muted px-2 py-1 ${
                    new Date(p.deadline).getTime() < Date.now()
                      ? "text-rose-700 dark:text-rose-300"
                      : "text-foreground/80"
                  }`}
                >
                  Due {formatDeadline(p.deadline)}
                </span>
              )}
            </div>
          </Link>
        ))}
        {packages.data && packages.data.length === 0 && (
          <div className="glass col-span-full rounded-2xl p-10 text-center text-sm text-muted-foreground">
            <ClipboardCheck className="mx-auto mb-3 h-8 w-8 text-foreground/40" aria-hidden />
            {canMake
              ? "No test packages yet. Make one with New: choose the tests, their length, time limits and anti-cheat, then invite people."
              : "No test packages to show. You see the packages you made and those for positions you see."}
          </div>
        )}
      </div>

      {orgId && creating && (
        <PackageEditor
          open={creating}
          onOpenChange={setCreating}
          initial={{
            name: "",
            requisitionId: null,
            tests: TEST_KEYS.map(defaultPackageTest),
            deadline: fromLocalInput(inAWeek()),
          }}
          positions={positions.data ?? []}
          testsLocked={false}
          onSave={async (draft) => {
            const id = await savePackage({ orgId, ...draft });
            await qc.invalidateQueries({ queryKey: packagesKey(orgId) });
            toast.success("Test package saved");
            void navigate({ to: "/test-packages/$id", params: { id } });
          }}
        />
      )}
    </div>
  );
}
