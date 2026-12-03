import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { AlertTriangle, Network, X } from "lucide-react";
import { toast } from "sonner";
import { useOrg } from "@/lib/org";
import { cn } from "@/lib/utils";
import { chartsKey, fetchCharts, fetchOrgPeople, orgPeopleKey } from "@/lib/orgCharts";
import {
  addSupervisors,
  fetchSupervisors,
  removeSupervisor,
  supervisorsKey,
  wouldCycle,
} from "@/lib/supervisors";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

/**
 * The Supervisors tab of the Org chart & teams page: a table of everyone
 * and their supervisors. Those from the active org chart follow it by
 * themselves (the database keeps them in step); Admins may add more by hand.
 * People without one are highlighted. Relationships that would go round in a
 * circle can't be made.
 */
export function SupervisorsPanel() {
  const qc = useQueryClient();
  const { orgId } = useOrg();
  const peopleQ = useQuery({
    queryKey: orgPeopleKey(orgId),
    enabled: !!orgId,
    queryFn: () => fetchOrgPeople(orgId!),
  });
  const edgesQ = useQuery({
    queryKey: supervisorsKey(orgId),
    enabled: !!orgId,
    queryFn: () => fetchSupervisors(orgId!),
  });
  const chartsQ = useQuery({
    queryKey: chartsKey(orgId),
    enabled: !!orgId,
    queryFn: () => fetchCharts(orgId!),
  });
  const activeChart = (chartsQ.data ?? []).find((c) => c.status === "active")?.name ?? null;
  const [query, setQuery] = useState("");
  const [onlyMissing, setOnlyMissing] = useState(false);
  const [busy, setBusy] = useState(false);

  if (!orgId) return null;
  const people = peopleQ.data ?? [];
  const inOrg = new Set(people.map((p) => p.id));
  const edges = (edgesQ.data ?? []).filter(
    (e) => inOrg.has(e.person_id) && inOrg.has(e.supervisor_id),
  );
  const nameOf = (id: string) => people.find((p) => p.id === id)?.name ?? "Someone";
  const supervisorsOf = (id: string) =>
    edges.filter((e) => e.person_id === id).map((e) => e.supervisor_id);
  /** Whether this relationship comes from the active org chart. */
  const fromChart = (person: string, supervisor: string) =>
    edges.some((e) => e.person_id === person && e.supervisor_id === supervisor && e.from_chart);
  const supervises = (id: string) => edges.filter((e) => e.supervisor_id === id).length;

  const run = async (action: () => Promise<void>, ok?: string) => {
    setBusy(true);
    try {
      await action();
      if (ok) toast.success(ok);
    } catch (e) {
      toast.error(
        e && typeof e === "object" && "message" in e ? String(e.message) : "Something went wrong",
      );
    } finally {
      await qc.invalidateQueries({ queryKey: supervisorsKey(orgId) });
      setBusy(false);
    }
  };

  const missing = people.filter((p) => supervisorsOf(p.id).length === 0);
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const shown = people
    .filter((p) => !onlyMissing || supervisorsOf(p.id).length === 0)
    .filter((p) =>
      words.every((w) =>
        `${p.name} ${supervisorsOf(p.id).map(nameOf).join(" ")}`.toLowerCase().includes(w),
      ),
    );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start gap-3 rounded-2xl border-2 border-border bg-card p-4">
        <div className="min-w-0 flex-1 space-y-1">
          <p className="text-sm">
            <strong>{people.length - missing.length}</strong> of {people.length} people have a
            supervisor
            {missing.length > 0 && (
              <>
                {" "}
                · <strong className="text-amber-700 dark:text-amber-300">
                  {missing.length}
                </strong>{" "}
                without one
              </>
            )}
            .
          </p>
          <p className="text-xs text-muted-foreground">
            {activeChart ? (
              <>
                <Network className="inline h-3 w-3" /> Relationships follow the active org chart,{" "}
                {activeChart}, by themselves: a unit's head supervises its members, and is
                supervised by the head of the unit above. To change them, change the chart.{" "}
              </>
            ) : (
              "Make an org chart active and supervisor relationships follow it by themselves. "
            )}
            Admins can add more by hand; the chart shows them as "also under". Someone can have
            several supervisors; relationships can't go round in a circle.
          </p>
        </div>
      </div>

      <section className="space-y-3 rounded-2xl border-2 border-border bg-card p-4">
        <div className="flex flex-wrap items-center gap-3">
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Find a person or supervisor"
            aria-label="Find a person or supervisor"
            className="h-9 sm:max-w-xs"
          />
          <span className="flex-1" />
          <label className="flex items-center gap-2 text-sm">
            <Switch checked={onlyMissing} onCheckedChange={setOnlyMissing} />
            Only people without a supervisor
          </label>
        </div>
        {peopleQ.isLoading || edgesQ.isLoading ? (
          <p className="text-sm text-muted-foreground">Loading…</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs text-muted-foreground">
                  <th className="w-64 py-2 pr-3 font-semibold">Person</th>
                  <th className="py-2 font-semibold">Supervisors</th>
                </tr>
              </thead>
              <tbody>
                {shown.map((p) => {
                  const sups = supervisorsOf(p.id);
                  const none = sups.length === 0;
                  const options = people.filter((x) => x.id !== p.id && !sups.includes(x.id));
                  return (
                    <tr
                      key={p.id}
                      className={cn(
                        "border-b border-border/60 align-top",
                        none && "bg-amber-50/70 dark:bg-amber-950/30",
                      )}
                    >
                      <td className={cn("py-2 pr-3", none && "border-l-4 border-l-amber-400 pl-2")}>
                        <div className="font-medium">{p.name}</div>
                        {supervises(p.id) > 0 && (
                          <div className="text-xs text-muted-foreground">
                            Supervises {supervises(p.id)}
                          </div>
                        )}
                        {none && (
                          <div className="mt-0.5 flex items-center gap-1 text-xs font-medium text-amber-800 dark:text-amber-300">
                            <AlertTriangle className="h-3.5 w-3.5" /> No supervisor set
                          </div>
                        )}
                      </td>
                      <td className="py-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {sups.map((s) =>
                            fromChart(p.id, s) ? (
                              <span
                                key={s}
                                title="From the active org chart: change the chart to change this"
                                className="flex items-center gap-1 rounded-full border-2 border-border bg-background py-0.5 pl-2 pr-2.5"
                              >
                                <Network className="h-3 w-3 text-muted-foreground" />
                                {nameOf(s)}
                              </span>
                            ) : (
                              <span
                                key={s}
                                title="Added by hand"
                                className="flex items-center gap-1 rounded-full border-2 border-border bg-background py-0.5 pl-2.5 pr-1"
                              >
                                {nameOf(s)}
                                <button
                                  type="button"
                                  disabled={busy}
                                  aria-label={`Remove ${nameOf(s)} as supervisor of ${p.name}`}
                                  onClick={() =>
                                    run(
                                      () =>
                                        removeSupervisor(orgId, {
                                          person_id: p.id,
                                          supervisor_id: s,
                                        }),
                                      `${nameOf(s)} no longer supervises ${p.name}`,
                                    )
                                  }
                                  className="rounded-full p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground"
                                >
                                  <X className="h-3.5 w-3.5" />
                                </button>
                              </span>
                            ),
                          )}
                          <Select
                            value=""
                            disabled={busy}
                            onValueChange={(s) =>
                              s &&
                              run(
                                () =>
                                  addSupervisors(orgId, [{ person_id: p.id, supervisor_id: s }]),
                                `${nameOf(s)} supervises ${p.name}`,
                              )
                            }
                          >
                            <SelectTrigger
                              className="h-8 w-44"
                              aria-label={`Add a supervisor for ${p.name}`}
                            >
                              <SelectValue placeholder="Add a supervisor" />
                            </SelectTrigger>
                            <SelectContent>
                              {options.map((x) => {
                                const circular = wouldCycle(edges, p.id, x.id);
                                return (
                                  <SelectItem key={x.id} value={x.id} disabled={circular}>
                                    {x.name}
                                    {circular ? " — would be circular" : ""}
                                  </SelectItem>
                                );
                              })}
                            </SelectContent>
                          </Select>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {shown.length === 0 && (
              <p className="py-4 text-sm text-muted-foreground">
                {onlyMissing ? "Everyone has a supervisor." : "No one matches."}
              </p>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
