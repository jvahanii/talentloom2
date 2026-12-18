import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { ClipboardCheck, Plus } from "lucide-react";
import { toast } from "sonner";
import { useOrg } from "@/lib/org";
import { useAccess } from "@/lib/access";
import { TEST_KEYS, TESTS, defaultPackageTest } from "@/lib/assessments";
import { fetchPackages, packagesKey, savePackage, usePositions } from "@/lib/assessmentsData";
import { PackageEditor } from "@/components/assessments/PackageEditor";
import { formatDeadline, fromLocalInput, inAWeek } from "@/components/assessments/deadlineInput";

export const Route = createFileRoute("/_authenticated/test-packages/")({
  head: () => ({ meta: [{ title: "Test packages — Talentloom" }] }),
  component: TestPackages,
});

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
        <div className="min-w-0">
          <h1 className="font-display text-2xl font-bold sm:text-3xl">Test packages</h1>
          <p className="text-sm text-muted-foreground">
            Choose aptitude tests for a position and send each candidate a personal link.
          </p>
        </div>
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
