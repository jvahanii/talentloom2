/* Making or changing a test package: its name, the position it is for, the
 * deadline, and each test's length, time limit and anti-cheat. */
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { RequiredIndicator } from "@/components/ui/label";
import {
  TESTS,
  TEST_KEYS,
  defaultPackageTest,
  type PackageTest,
  type TestKey,
} from "@/lib/assessments";
import { fromLocalInput, toLocalInput } from "@/components/assessments/deadlineInput";

const INPUT = "rounded-xl border border-input bg-white/70 px-3 py-2 text-sm dark:bg-background";

export type PackageDraft = {
  id?: string;
  name: string;
  requisitionId: string | null;
  tests: PackageTest[];
  /** When the tests must be done by, or null for no deadline. */
  deadline: string | null;
};

export function PackageEditor({
  open,
  onOpenChange,
  initial,
  positions,
  testsLocked,
  onSave,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  initial: PackageDraft;
  positions: { id: string; title: string }[];
  /** People have been invited: the tests stay as they are, so results keep matching them. */
  testsLocked: boolean;
  onSave: (draft: PackageDraft) => Promise<void>;
}) {
  const [name, setName] = useState(initial.name);
  const [requisitionId, setRequisitionId] = useState(initial.requisitionId);
  const [tests, setTests] = useState<PackageTest[]>(initial.tests);
  const initialDeadline = toLocalInput(initial.deadline);
  const [deadline, setDeadline] = useState(initialDeadline);
  // What was typed into the number fields, so a half-typed number can be corrected.
  const [counts, setCounts] = useState<Record<string, string>>(() =>
    Object.fromEntries(initial.tests.map((t) => [t.test, String(t.count)])),
  );
  const [minutes, setMinutes] = useState<Record<string, string>>(() =>
    Object.fromEntries(initial.tests.map((t) => [t.test, String(t.minutes ?? "")])),
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const chosen = (k: TestKey) => tests.find((t) => t.test === k);
  const toggle = (k: TestKey) => {
    if (chosen(k)) {
      setTests(tests.filter((t) => t.test !== k));
      return;
    }
    const t = defaultPackageTest(k);
    setCounts({ ...counts, [k]: String(t.count) });
    setMinutes({ ...minutes, [k]: String(t.minutes ?? "") });
    // Kept in the order of the list, so the package reads the same everywhere.
    setTests([...tests, t].sort((a, b) => TEST_KEYS.indexOf(a.test) - TEST_KEYS.indexOf(b.test)));
  };
  const change = (k: TestKey, patch: Partial<PackageTest>) =>
    setTests(tests.map((t) => (t.test === k ? { ...t, ...patch } : t)));

  /** The tests with the typed numbers, or what is wrong with them. */
  const checked = (): PackageTest[] | string => {
    if (!tests.length) return "Choose at least one test.";
    const out: PackageTest[] = [];
    for (const t of tests) {
      const info = TESTS[t.test];
      const n = Number(counts[t.test]);
      if (!Number.isInteger(n) || n < info.min || n > info.max) {
        return `${info.name}: give from ${info.min} to ${info.max} ${info.unit}.`;
      }
      let m: number | null = null;
      if (info.timed && t.minutes !== null) {
        m = Number(minutes[t.test]);
        if (!Number.isInteger(m) || m < 1 || m > 240) {
          return `${info.name}: give the time limit in whole minutes, from 1 to 240.`;
        }
      }
      out.push({ ...t, count: n, minutes: m });
    }
    return out;
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = checked();
    if (typeof result === "string") {
      setError(result);
      return;
    }
    if (!name.trim()) {
      setError("Give the package a name.");
      return;
    }
    const due = fromLocalInput(deadline);
    // A deadline already passed may stay as it was, but a new one must be ahead.
    if (due && deadline !== initialDeadline && new Date(due).getTime() < Date.now()) {
      setError("The deadline is in the past.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await onSave({
        id: initial.id,
        name: name.trim(),
        requisitionId,
        tests: result,
        deadline: due,
      });
      onOpenChange(false);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{initial.id ? "Edit test package" : "New test package"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-muted-foreground">
              Name <RequiredIndicator />
            </span>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Software developer, first round"
              className={`w-full ${INPUT}`}
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-muted-foreground">
              For the position
            </span>
            <select
              value={requisitionId ?? ""}
              onChange={(e) => setRequisitionId(e.target.value || null)}
              className={`w-full ${INPUT}`}
            >
              <option value="">No position</option>
              {positions.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title}
                </option>
              ))}
            </select>
            <span className="mt-1 block text-xs text-muted-foreground">
              Everyone who sees the position sees the package and its results, and its candidates
              can be invited in a click.
            </span>
          </label>

          <label className="block">
            <span className="mb-1 block text-xs font-medium text-muted-foreground">
              Deadline (your time)
            </span>
            <input
              type="datetime-local"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className={`w-full sm:w-64 ${INPUT}`}
            />
            <span className="mt-1 block text-xs text-muted-foreground">
              Everyone invited must finish the tests by then; after it, tests can't be started. It
              is in the invitation email. Leave empty for no deadline. You can give a person a
              deadline of their own on the package's page.
            </span>
          </label>

          <fieldset disabled={testsLocked}>
            <legend className="mb-2 text-xs font-medium text-muted-foreground">
              Tests <RequiredIndicator />
              {testsLocked && (
                <span className="ml-1 font-normal">
                  — people have been invited, so the tests can no longer change. Make a new package
                  for other tests.
                </span>
              )}
            </legend>
            <ul className="space-y-2">
              {TEST_KEYS.map((k) => {
                const info = TESTS[k];
                const t = chosen(k);
                return (
                  <li
                    key={k}
                    className={`rounded-xl border px-3 py-2.5 ${
                      t ? "border-primary/40 bg-primary/5" : "border-border"
                    }`}
                  >
                    <label className="flex items-center gap-2 text-sm font-semibold">
                      <input type="checkbox" checked={!!t} onChange={() => toggle(k)} />
                      {info.name}
                    </label>
                    {t && (
                      <div className="mt-2 grid gap-x-4 gap-y-2 pl-6 text-sm sm:grid-cols-2">
                        <label className="flex items-center gap-2">
                          <input
                            inputMode="numeric"
                            value={counts[k] ?? ""}
                            onChange={(e) => setCounts({ ...counts, [k]: e.target.value })}
                            aria-label={`${info.name}: number of ${info.unit}`}
                            className={`w-20 ${INPUT} py-1`}
                          />
                          <span className="text-muted-foreground">
                            {info.unit} ({info.min}–{info.max})
                          </span>
                        </label>
                        {info.timed ? (
                          <div className="flex flex-wrap items-center gap-2">
                            <label className="flex items-center gap-1.5">
                              <input
                                type="checkbox"
                                checked={t.minutes !== null}
                                onChange={(e) => {
                                  const n = Number(counts[k]) || info.defaultCount;
                                  const m = info.minutesFor(
                                    Math.min(info.max, Math.max(info.min, n)),
                                  );
                                  change(k, { minutes: e.target.checked ? m : null });
                                  if (e.target.checked) setMinutes({ ...minutes, [k]: String(m) });
                                }}
                              />
                              Time limit
                            </label>
                            {t.minutes !== null && (
                              <label className="flex items-center gap-1.5">
                                <input
                                  inputMode="numeric"
                                  value={minutes[k] ?? ""}
                                  onChange={(e) => setMinutes({ ...minutes, [k]: e.target.value })}
                                  aria-label={`${info.name}: time limit in minutes`}
                                  className={`w-16 ${INPUT} py-1`}
                                />
                                <span className="text-muted-foreground">min</span>
                              </label>
                            )}
                          </div>
                        ) : (
                          <span className="text-muted-foreground">No time limit</span>
                        )}
                        <div className="flex flex-wrap gap-x-4 gap-y-1 sm:col-span-2">
                          <label className="flex items-center gap-1.5">
                            <input
                              type="checkbox"
                              checked={t.integrity.enabled}
                              onChange={(e) =>
                                change(k, {
                                  integrity: { ...t.integrity, enabled: e.target.checked },
                                })
                              }
                            />
                            Anti-cheat
                          </label>
                          {t.integrity.enabled && (
                            <>
                              <label className="flex items-center gap-1.5">
                                <input
                                  type="checkbox"
                                  checked={t.integrity.requireFullscreen}
                                  onChange={(e) =>
                                    change(k, {
                                      integrity: {
                                        ...t.integrity,
                                        requireFullscreen: e.target.checked,
                                      },
                                    })
                                  }
                                />
                                Full screen
                              </label>
                              <label className="flex items-center gap-1.5">
                                <input
                                  type="checkbox"
                                  checked={t.integrity.mouseOnly}
                                  onChange={(e) =>
                                    change(k, {
                                      integrity: { ...t.integrity, mouseOnly: e.target.checked },
                                    })
                                  }
                                />
                                Mouse / touch only
                              </label>
                              <label className="flex items-center gap-1.5">
                                <input
                                  type="checkbox"
                                  checked={t.integrity.cameraMonitoring}
                                  onChange={(e) =>
                                    change(k, {
                                      integrity: {
                                        ...t.integrity,
                                        cameraMonitoring: e.target.checked,
                                      },
                                    })
                                  }
                                />
                                Webcam
                              </label>
                              <label className="flex items-center gap-1.5">
                                <input
                                  type="checkbox"
                                  checked={!!t.integrity.microphoneMonitoring}
                                  onChange={(e) =>
                                    change(k, {
                                      integrity: {
                                        ...t.integrity,
                                        microphoneMonitoring: e.target.checked,
                                      },
                                    })
                                  }
                                />
                                Microphone
                              </label>
                            </>
                          )}
                        </div>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </fieldset>

          {error && <p className="text-sm text-destructive">{error}</p>}
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              className="rounded-xl border border-border px-3 py-2 text-sm"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="btn-teal rounded-xl px-4 py-2 text-sm font-semibold"
            >
              {saving ? "Saving…" : "Save"}
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
