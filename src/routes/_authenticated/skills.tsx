import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { GripVertical, Star, Trash2, X } from "lucide-react";
import {
  addOrgSkill,
  fetchOrgSkills,
  orgSkillListKey,
  removeOrgSkill,
  setStrategic,
} from "@/lib/orgSkills";
import { getMyProfileId } from "@/lib/auth";
import {
  fetchLearningGroups,
  groupOf,
  learnTogether,
  learningGroupsKey,
  leaveLearningGroup,
  type LearningGroup,
} from "@/lib/learning";
import { updatePersonSkills } from "@/lib/people.functions";
import { Button } from "@/components/ui/button";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/app-client";
import { useOrg } from "@/lib/org";
import { REPORT_ROW, useAccess, useMyReportingLine } from "@/lib/access";
import {
  skillLevelLabel,
  skillLevelColor,
  displayLevel,
  skillLevelValues,
  type Skill,
  type SkillLevel,
} from "@/lib/skills";
import { fetchMemberSkills, setMemberSkillLevel } from "@/lib/skillLevels";
import { useSkillLevelNames } from "@/hooks/useSkillLevelNames";
import { orgSkillNamesKey, useOrgSkillNames } from "@/hooks/useOrgSkillNames";
import { SkillNameInput } from "@/components/SkillsInput";
import { SkillDevelopment } from "@/components/SkillDevelopment";
import { OrgTopology } from "@/components/OrgTopology";
import { SkillLevelsPanel } from "@/components/SkillLevelsPanel";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useRememberedTab } from "@/hooks/useRememberedTab";
import { ManualSkillMerge, SkillMergeSuggestions } from "@/components/SkillMergeSuggestions";
import { canonicalSkillName } from "@/lib/skills";
import { Input } from "@/components/ui/input";

export const Route = createFileRoute("/_authenticated/skills")({
  head: () => ({ meta: [{ title: "Skills — Talentloom" }] }),
  component: SkillsPage,
});

type PersonSkills = {
  userId: string;
  name: string | null;
  email: string | null;
  skills: { name: string; level: SkillLevel | null }[];
};

type SkillGroup = {
  name: string;
  people: { userId: string; label: string; level: SkillLevel | null }[];
  /** Set when the skill is on the organisation's own list (it may have no holders). */
  listId?: string;
  /** A skill the organisation wants to build up. */
  strategic?: boolean;
};

function SkillsPage() {
  const { orgId, orgs } = useOrg();
  const levelNames = useSkillLevelNames();
  const knownSkills = useOrgSkillNames();
  const orgName = orgs.find((o) => o.org_id === orgId)?.name ?? "this organisation";
  const [filter, setFilter] = useState("");
  const qc = useQueryClient();
  const [busy, setBusy] = useState(false);
  // The tab last used, remembered in this browser.
  const [tab, chooseTab] = useRememberedTab(
    "skills",
    ["skills", "levels", "development", "topology"] as const,
    "skills",
  );
  const [newSkill, setNewSkill] = useState("");
  const [strategicOnly, setStrategicOnly] = useState(false);
  const [newPerson, setNewPerson] = useState("");
  // Everyone keeps their own skills; supervisors also those of the people below
  // them, Admins everyone's. The organisation's skill list, strategic skills,
  // merging and level names are Admins'.
  const access = useAccess();
  // People add and remove their own skills; levels are set by an Admin or the
  // person's supervisor.
  const canEditSkills = (userId: string) => userId === access.me || access.canManage(userId);
  const canSetLevel = (userId: string) => access.canManage(userId);
  // Everyone sees everyone's skills and levels; my reporting line stands out.
  const myLine = useMyReportingLine();
  const personForNew = newPerson || (access.isAdmin ? "" : (access.me ?? ""));
  const [newLevel, setNewLevel] = useState("");
  const [addTo, setAddTo] = useState<Record<string, { person: string; level: string }>>({});
  // Learning together: drag a name onto another in the same skill, or tap one and then the other.
  const [picked, setPicked] = useState<{ userId: string; skill: string } | null>(null);
  const [dragging, setDragging] = useState<{ userId: string; skill: string } | null>(null);
  const [dropOn, setDropOn] = useState<string | null>(null);

  const learning = useQuery({
    queryKey: learningGroupsKey(orgId),
    enabled: !!orgId,
    queryFn: () => fetchLearningGroups(orgId!),
  });
  const learningGroups = learning.data ?? [];

  const linkPeople = async (skill: string, mover: string, target: string) => {
    setPicked(null);
    if (!orgId || mover === target) return;
    setBusy(true);
    try {
      const created = await learnTogether({
        orgId,
        topic: skill,
        mover,
        target,
        me: await getMyProfileId(),
        groups: learningGroups,
      });
      const who = (id: string) => {
        const p = people.data?.find((x) => x.userId === id);
        return p?.name || p?.email || "Someone";
      };
      if (created) toast.success(`${who(mover)} is learning ${skill} with ${who(target)}`);
      else toast.info("They already learn this together");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not link them");
    } finally {
      await qc.invalidateQueries({ queryKey: learningGroupsKey(orgId) });
      setBusy(false);
    }
  };

  const leaveGroup = async (group: LearningGroup, userId: string) => {
    setBusy(true);
    try {
      await leaveLearningGroup(group, userId);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not update the group");
    } finally {
      await qc.invalidateQueries({ queryKey: learningGroupsKey(orgId) });
      setBusy(false);
    }
  };

  const save = async (userId: string, change: (list: Skill[]) => Skill[], ok?: string) => {
    const person = people.data?.find((p) => p.userId === userId);
    if (!person || !orgId) return false;
    setBusy(true);
    try {
      await updatePersonSkills({ data: { orgId, userId, skills: change(person.skills) } });
      await qc.invalidateQueries({ queryKey: ["org-skills", orgId] });
      void qc.invalidateQueries({ queryKey: orgSkillNamesKey(orgId) });
      if (ok) toast.success(ok);
      return true;
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not save");
      return false;
    } finally {
      setBusy(false);
    }
  };
  const toLevel = (v: string) => (v ? (Number(v) as SkillLevel) : null);
  const addSkill = (userId: string, name: string, level: SkillLevel | null) =>
    save(
      userId,
      (list) =>
        list.some((s) => s.name.toLowerCase() === name.toLowerCase())
          ? list.map((s) => (s.name.toLowerCase() === name.toLowerCase() ? { ...s, level } : s))
          : [...list, { name, level }],
      "Skill saved",
    );
  // A level change shows at once and is saved with a single row update; the
  // chart's history catches up in the background. A failure puts it back.
  const setLevel = async (userId: string, name: string, level: SkillLevel | null) => {
    if (!orgId) return;
    const key = ["org-skills", orgId];
    const before = qc.getQueryData<PersonSkills[]>(key);
    const same = (s: { name: string }) => s.name.toLowerCase() === name.toLowerCase();
    qc.setQueryData<PersonSkills[]>(key, (old) =>
      (old ?? []).map((p) =>
        p.userId === userId
          ? { ...p, skills: p.skills.map((s) => (same(s) ? { ...s, level } : s)) }
          : p,
      ),
    );
    try {
      await setMemberSkillLevel(orgId, userId, name, level);
      void qc.invalidateQueries({ queryKey: [...key, "history"] });
    } catch (e) {
      qc.setQueryData(key, before);
      toast.error(e instanceof Error ? e.message : "Could not change the level");
    }
  };
  const removeSkill = async (userId: string, name: string) => {
    const ok = await save(
      userId,
      (list) => list.filter((s) => s.name.toLowerCase() !== name.toLowerCase()),
      "Removed",
    );
    // Without the skill there's nothing to learn together in it.
    const group = groupOf(learningGroups, name, userId);
    if (ok && group) await leaveGroup(group, userId);
  };
  const selectCls =
    "h-9 rounded-full border-2 border-border bg-background px-3 text-sm disabled:opacity-50";

  const people = useQuery({
    queryKey: ["org-skills", orgId],
    enabled: !!orgId,
    queryFn: async (): Promise<PersonSkills[]> => {
      const { data: rows, error } = await supabase
        .from("organization_members")
        .select("user_id")
        .eq("org_id", orgId!);
      if (error) throw error;
      const ids = (rows ?? []).map((r) => r.user_id);
      if (!ids.length) return [];
      const { data: profiles, error: pError } = await supabase
        .from("profiles")
        .select("id, full_name, email")
        .in("id", ids);
      if (pError) throw pError;
      const skillsOf = await fetchMemberSkills(orgId!, ids);
      return (
        (profiles ?? []) as unknown as {
          id: string;
          full_name: string | null;
          email: string | null;
        }[]
      ).map((p) => ({
        userId: p.id,
        name: p.full_name,
        email: p.email,
        skills: skillsOf.get(p.id) ?? [],
      }));
    },
  });

  const orgSkills = useQuery({
    queryKey: orgSkillListKey(orgId),
    enabled: !!orgId,
    queryFn: () => fetchOrgSkills(orgId!),
  });

  const groups = useMemo<SkillGroup[]>(() => {
    const bySkill = new Map<string, SkillGroup>();
    for (const p of people.data ?? []) {
      const label = p.name || p.email || "Unnamed";
      for (const s of p.skills) {
        const key = s.name.toLowerCase();
        let g = bySkill.get(key);
        if (!g) {
          g = { name: s.name, people: [] };
          bySkill.set(key, g);
        }
        g.people.push({ userId: p.userId, label, level: s.level });
      }
    }
    // Skills on the organisation's list show even when nobody has them yet.
    for (const o of orgSkills.data ?? []) {
      const g = bySkill.get(o.name.toLowerCase());
      if (g) {
        g.listId = o.id;
        g.strategic = o.strategic;
      } else {
        bySkill.set(o.name.toLowerCase(), {
          name: o.name,
          people: [],
          listId: o.id,
          strategic: o.strategic,
        });
      }
    }
    const list = [...bySkill.values()];
    for (const g of list) {
      g.people.sort((a, b) => (b.level ?? 0) - (a.level ?? 0) || a.label.localeCompare(b.label));
    }
    // Skills nobody has yet come first, so they get noticed and filled; then the most widely held.
    list.sort(
      (a, b) =>
        Number(!!b.strategic) - Number(!!a.strategic) ||
        Number(b.people.length === 0) - Number(a.people.length === 0) ||
        b.people.length - a.people.length ||
        a.name.localeCompare(b.name),
    );
    return list;
  }, [people.data, orgSkills.data]);

  const refreshList = () =>
    Promise.all([
      qc.invalidateQueries({ queryKey: orgSkillListKey(orgId) }),
      qc.invalidateQueries({ queryKey: orgSkillNamesKey(orgId) }),
    ]);

  const addToList = async (name: string) => {
    if (!orgId) return false;
    if (groups.some((g) => g.name.toLowerCase() === name.toLowerCase())) {
      toast.info(`${name} is already in the organisation's skills`);
      return true;
    }
    setBusy(true);
    try {
      await addOrgSkill(orgId, name, await getMyProfileId());
      await refreshList();
      toast.success(`Added ${name} to the organisation's skills`);
      return true;
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not add the skill");
      return false;
    } finally {
      setBusy(false);
    }
  };

  const removeFromList = async (id: string, name: string) => {
    setBusy(true);
    try {
      await removeOrgSkill(id);
      await refreshList();
      toast.success(`Removed ${name}`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not remove the skill");
    } finally {
      setBusy(false);
    }
  };

  if (!orgId) return null;

  const q = filter.trim().toLowerCase();
  const visible = groups.filter(
    (g) =>
      (!strategicOnly || g.strategic) &&
      (!q ||
        g.name.toLowerCase().includes(q) ||
        g.people.some((p) => p.label.toLowerCase().includes(q))),
  );
  const strategicCount = groups.filter((g) => g.strategic).length;

  const toggleStrategic = async (g: SkillGroup) => {
    setBusy(true);
    try {
      await setStrategic(orgId, g.name, !g.strategic, await getMyProfileId());
      await qc.invalidateQueries({ queryKey: orgSkillListKey(orgId) });
      toast.success(
        g.strategic ? `${g.name} is no longer strategic` : `${g.name} marked strategic`,
      );
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not change the skill");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <div>
        <h1 className="text-2xl font-bold">Skills</h1>
        <p className="text-sm text-muted-foreground">
          Every skill in {orgName}, who has it, at what level, and how levels develop.
        </p>
      </div>

      {/* Naming the skill levels is an organisation setting: only Admins see the tab. */}
      <Tabs value={tab === "levels" && !access.isAdmin ? "skills" : tab} onValueChange={chooseTab}>
        <TabsList className="flex-wrap">
          <TabsTrigger value="skills">Skills ({groups.length})</TabsTrigger>
          {access.isAdmin && <TabsTrigger value="levels">Levels</TabsTrigger>}
          <TabsTrigger value="development">Development</TabsTrigger>
          <TabsTrigger value="topology">Org topology map</TabsTrigger>
        </TabsList>

        {access.isAdmin && (
          <TabsContent value="levels">
            <SkillLevelsPanel orgId={orgId} />
          </TabsContent>
        )}

        <TabsContent value="topology">
          <OrgTopology orgId={orgId} />
        </TabsContent>

        <TabsContent value="development">
          <SkillDevelopment
            orgId={orgId}
            people={(people.data ?? []).map((p) => ({
              userId: p.userId,
              label: p.name || p.email || "Unnamed",
            }))}
            levelNames={levelNames}
          />
        </TabsContent>

        <TabsContent value="skills" className="space-y-5">
          <p className="text-sm text-muted-foreground">
            To have people learn a skill together, drag a name onto another name in the same skill —
            or tap one name and then the other.
          </p>

          {access.isAdmin && (
            <>
              <SkillMergeSuggestions
                orgId={orgId}
                skills={groups.map((g) => ({ name: g.name, count: g.people.length }))}
              />
              <ManualSkillMerge
                orgId={orgId}
                skills={groups.map((g) => ({ name: g.name, count: g.people.length }))}
              />
            </>
          )}

          <form
            className="flex flex-col gap-2 rounded-2xl border-2 border-border bg-card p-4 sm:flex-row sm:flex-wrap sm:items-center"
            onSubmit={async (e) => {
              e.preventDefault();
              const name = canonicalSkillName(knownSkills, newSkill);
              if (!name) return;
              if (!personForNew) {
                if (await addToList(name)) setNewSkill("");
                return;
              }
              const level = canSetLevel(personForNew) ? toLevel(newLevel) : null;
              if (await addSkill(personForNew, name, level)) {
                setNewSkill("");
                setNewLevel("");
              }
            }}
          >
            <span className="text-sm font-semibold">Add a skill</span>
            <SkillNameInput
              value={newSkill}
              onChange={setNewSkill}
              placeholder="Skill, e.g. Facilitation"
              className="sm:w-72"
            />
            <select
              className={selectCls}
              value={personForNew}
              onChange={(e) => setNewPerson(e.target.value)}
              aria-label="Person"
            >
              {access.isAdmin && <option value="">Nobody yet — just add the skill</option>}
              {(people.data ?? [])
                .filter((p) => canEditSkills(p.userId))
                .map((p) => (
                  <option key={p.userId} value={p.userId}>
                    {p.name || p.email || "Unnamed"}
                  </option>
                ))}
            </select>
            <select
              className={selectCls}
              value={personForNew && !canSetLevel(personForNew) ? "" : newLevel}
              onChange={(e) => setNewLevel(e.target.value)}
              disabled={!!personForNew && !canSetLevel(personForNew)}
              title={
                personForNew && !canSetLevel(personForNew)
                  ? "Levels are set by an Admin or your supervisor"
                  : undefined
              }
              aria-label="Level"
            >
              <option value="">No level</option>
              {skillLevelValues(levelNames).map((l) => (
                <option key={l} value={l}>
                  {skillLevelLabel(l, levelNames)}
                </option>
              ))}
            </select>
            <Button type="submit" disabled={busy || !newSkill.trim()}>
              Add
            </Button>
          </form>

          <div className="flex flex-wrap items-center gap-2">
            <Input
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder="Find a skill or a person"
              className="max-w-sm"
              aria-label="Find a skill or a person"
            />
            <button
              type="button"
              onClick={() => setStrategicOnly(!strategicOnly)}
              aria-pressed={strategicOnly}
              disabled={!strategicCount && !strategicOnly}
              className={`inline-flex h-10 items-center gap-1.5 rounded-xl border-2 px-3 text-sm font-medium disabled:opacity-50 ${
                strategicOnly ? "border-primary bg-primary/10 text-primary" : "border-border"
              }`}
            >
              <Star className={`h-4 w-4 ${strategicOnly ? "fill-current" : ""}`} />
              Strategic only{strategicCount ? ` (${strategicCount})` : ""}
            </button>
            {myLine.all.size > 0 && (
              <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <span className={"h-3 w-3 rounded-sm " + REPORT_ROW} />
                Your reports ({myLine.direct.size} direct
                {myLine.all.size > myLine.direct.size && `, ${myLine.all.size} in all`})
              </span>
            )}
          </div>

          {people.isLoading && <p className="text-sm text-muted-foreground">Loading…</p>}

          {!people.isLoading && visible.length === 0 && (
            <div className="rounded-2xl border-2 border-dashed border-border bg-card p-8 text-center">
              <p className="font-medium">
                {q || strategicOnly ? "Nothing matches" : "No skills yet"}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                {q || strategicOnly
                  ? "Try a different word, or show every skill."
                  : "Add the first skill above — each person's skills show up here grouped by skill."}
              </p>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((g) => (
              <div
                key={g.name}
                className={`${
                  g.people.length
                    ? "rounded-2xl border-2 border-border bg-card p-4"
                    : "rounded-2xl border-2 border-dashed border-[#FFD66B] bg-[#FFF6D6] p-4 dark:border-[#7A5C00] dark:bg-[#2E2610]"
                } ${g.strategic ? "ring-2 ring-primary ring-offset-2 ring-offset-background" : ""}`}
              >
                <div className="flex items-baseline justify-between gap-2">
                  <h2 className="flex min-w-0 items-center gap-1.5 font-semibold">
                    <span className="truncate">{g.name}</span>
                    {g.strategic && (
                      <span className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-primary/15 px-2 py-0.5 text-[11px] font-semibold text-primary">
                        <Star className="h-3 w-3 fill-current" /> Strategic
                      </span>
                    )}
                  </h2>
                  <span className="flex shrink-0 items-center gap-1 text-xs text-muted-foreground">
                    <button
                      type="button"
                      disabled={busy || !access.isAdmin}
                      onClick={() => toggleStrategic(g)}
                      aria-pressed={!!g.strategic}
                      className={`rounded-md p-1 hover:bg-primary/10 hover:text-primary ${
                        g.strategic ? "text-primary" : ""
                      }`}
                      aria-label={
                        g.strategic ? `${g.name} is strategic — unmark` : `Mark ${g.name} strategic`
                      }
                      title={g.strategic ? "Strategic — click to unmark" : "Mark as strategic"}
                    >
                      <Star className={`h-3.5 w-3.5 ${g.strategic ? "fill-current" : ""}`} />
                    </button>
                    {g.people.length} {g.people.length === 1 ? "person" : "people"}
                    {g.listId && !g.people.length && access.isAdmin && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => removeFromList(g.listId!, g.name)}
                        className="rounded-md p-1 hover:bg-destructive/10 hover:text-destructive"
                        aria-label={`Remove ${g.name} from the organisation's skills`}
                        title="Remove from the organisation's skills"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </span>
                </div>
                {!g.people.length && (
                  <p className="mt-3 text-sm text-muted-foreground">
                    <span className="mr-1.5 inline-block rounded-full bg-[#FFE9A8] px-2 py-0.5 text-xs font-semibold text-[#7A5C00]">
                      Nobody yet
                    </span>
                    Add someone below.
                  </p>
                )}
                <ul className="mt-3 space-y-1.5">
                  {g.people.map((p) => {
                    const key = `${g.name}|${p.userId}`;
                    const isPicked = picked?.skill === g.name && picked.userId === p.userId;
                    const canDrop =
                      (dragging?.skill === g.name && dragging.userId !== p.userId) ||
                      (picked?.skill === g.name && picked.userId !== p.userId);
                    const together = groupOf(learningGroups, g.name, p.userId);
                    const rank = myLine.rank(p.userId);
                    return (
                      <li
                        key={p.userId}
                        draggable={!busy}
                        onDragStart={(e) => {
                          e.dataTransfer.effectAllowed = "link";
                          e.dataTransfer.setData("text/plain", p.label);
                          setDragging({ userId: p.userId, skill: g.name });
                        }}
                        onDragEnd={() => {
                          setDragging(null);
                          setDropOn(null);
                        }}
                        onDragOver={(e) => {
                          if (dragging?.skill !== g.name || dragging.userId === p.userId) return;
                          e.preventDefault();
                          e.dataTransfer.dropEffect = "link";
                          if (dropOn !== key) setDropOn(key);
                        }}
                        onDragLeave={() => dropOn === key && setDropOn(null)}
                        onDrop={(e) => {
                          e.preventDefault();
                          const from = dragging;
                          setDragging(null);
                          setDropOn(null);
                          if (from && from.skill === g.name)
                            void linkPeople(g.name, from.userId, p.userId);
                        }}
                        className={`-mx-1.5 flex items-center justify-between gap-2 rounded-lg px-1.5 py-0.5 text-sm transition-colors ${
                          dropOn === key
                            ? "bg-primary/20 ring-2 ring-primary"
                            : isPicked
                              ? "bg-primary/10 ring-2 ring-primary/60"
                              : canDrop
                                ? "hover:bg-primary/10"
                                : ""
                        }${rank ? ` ${REPORT_ROW} rounded-l-none` : ""}`}
                        title={
                          rank === 2
                            ? `${p.label} reports to you`
                            : rank === 1
                              ? `${p.label} is in your reporting line`
                              : undefined
                        }
                      >
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => {
                            if (isPicked) setPicked(null);
                            else if (picked?.skill === g.name)
                              void linkPeople(g.name, picked.userId, p.userId);
                            else setPicked({ userId: p.userId, skill: g.name });
                          }}
                          className="flex min-w-0 cursor-grab items-center gap-1 text-left active:cursor-grabbing"
                          title={
                            picked?.skill === g.name && !isPicked
                              ? `Learn ${g.name} together with this person`
                              : "Drag onto someone to learn together, or tap and then tap someone"
                          }
                          aria-pressed={isPicked}
                        >
                          <GripVertical className="h-3.5 w-3.5 shrink-0 text-muted-foreground/60" />
                          <span className={"truncate" + (rank ? " font-semibold" : "")}>
                            {p.label}
                          </span>
                          {rank > 0 && (
                            <span className="shrink-0 rounded-full bg-sky-100 px-1.5 text-[10px] font-semibold text-sky-800 dark:bg-sky-900 dark:text-sky-200">
                              {rank === 2 ? "your report" : "your line"}
                            </span>
                          )}
                          {together && (
                            <span
                              className="shrink-0 rounded-full bg-primary/15 px-1.5 text-[10px] font-semibold text-primary"
                              title="Learning together"
                            >
                              {learningGroups
                                .filter((x) => x.topic.toLowerCase() === g.name.toLowerCase())
                                .indexOf(together) + 1}
                            </span>
                          )}
                        </button>
                        {!canEditSkills(p.userId) ? (
                          p.level != null && (
                            <span
                              className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${skillLevelColor(p.level, levelNames.length)}`}
                            >
                              {skillLevelLabel(
                                displayLevel(p.level, levelNames.length)!,
                                levelNames,
                              )}
                            </span>
                          )
                        ) : (
                          <span className="flex shrink-0 items-center gap-1">
                            {!canSetLevel(p.userId) ? (
                              p.level != null && (
                                <span
                                  className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${skillLevelColor(p.level, levelNames.length)}`}
                                  title="Levels are set by an Admin or your supervisor"
                                >
                                  {skillLevelLabel(
                                    displayLevel(p.level, levelNames.length)!,
                                    levelNames,
                                  )}
                                </span>
                              )
                            ) : (
                              <select
                                className={`rounded-full border-0 px-2.5 py-0.5 text-xs font-medium ${skillLevelColor(p.level, levelNames.length)}`}
                                value={displayLevel(p.level, levelNames.length) ?? ""}
                                disabled={busy}
                                onChange={(e) =>
                                  setLevel(p.userId, g.name, toLevel(e.target.value))
                                }
                                aria-label={`${p.label} level in ${g.name}`}
                              >
                                <option value="">no level</option>
                                {skillLevelValues(levelNames).map((l) => (
                                  <option key={l} value={l}>
                                    {skillLevelLabel(l, levelNames)}
                                  </option>
                                ))}
                              </select>
                            )}
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => removeSkill(p.userId, g.name)}
                              className="rounded-full p-1 text-muted-foreground hover:bg-secondary"
                              aria-label={`Remove ${g.name} from ${p.label}`}
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </span>
                        )}
                      </li>
                    );
                  })}
                </ul>
                {(() => {
                  const known = new Map(g.people.map((p) => [p.userId, p.label]));
                  const together = learningGroups
                    .filter((x) => x.topic.toLowerCase() === g.name.toLowerCase())
                    .map((x) => ({ ...x, members: x.members.filter((m) => known.has(m)) }));
                  if (!together.length) return null;
                  return (
                    <div className="mt-3 space-y-1.5 border-t-2 border-dashed border-border pt-3">
                      <p className="text-xs font-semibold text-muted-foreground">Learning with</p>
                      {together.map((lg, i) => (
                        <div key={lg.id} className="flex flex-wrap items-center gap-1 text-xs">
                          <span className="rounded-full bg-primary/15 px-1.5 font-semibold text-primary">
                            {i + 1}
                          </span>
                          {lg.members.map((m) => (
                            <span
                              key={m}
                              className="inline-flex items-center gap-0.5 rounded-full bg-secondary px-2 py-0.5"
                            >
                              {known.get(m)}
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => {
                                  const full = learningGroups.find((x) => x.id === lg.id);
                                  if (full) void leaveGroup(full, m);
                                }}
                                className="rounded-full text-muted-foreground hover:text-destructive"
                                aria-label={`Take ${known.get(m)} out of this learning group`}
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </span>
                          ))}
                        </div>
                      ))}
                    </div>
                  );
                })()}
                {(() => {
                  const others = (people.data ?? []).filter(
                    (p) => canEditSkills(p.userId) && !g.people.some((x) => x.userId === p.userId),
                  );
                  if (!others.length) return null;
                  const st = addTo[g.name] ?? { person: "", level: "" };
                  const set = (v: Partial<typeof st>) =>
                    setAddTo((a) => ({ ...a, [g.name]: { ...st, ...v } }));
                  return (
                    <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t-2 border-dashed border-border pt-3">
                      <select
                        className={`${selectCls} min-w-0 flex-1`}
                        value={st.person}
                        onChange={(e) => set({ person: e.target.value })}
                        aria-label={`Add person to ${g.name}`}
                      >
                        <option value="">+ Add person</option>
                        {others.map((p) => (
                          <option key={p.userId} value={p.userId}>
                            {p.name || p.email || "Unnamed"}
                          </option>
                        ))}
                      </select>
                      <select
                        className={selectCls}
                        value={st.level}
                        onChange={(e) => set({ level: e.target.value })}
                        aria-label="Level"
                      >
                        <option value="">No level</option>
                        {skillLevelValues(levelNames).map((l) => (
                          <option key={l} value={l}>
                            {skillLevelLabel(l, levelNames)}
                          </option>
                        ))}
                      </select>
                      <Button
                        size="sm"
                        disabled={busy || !st.person}
                        onClick={async () => {
                          if (await addSkill(st.person, g.name, toLevel(st.level)))
                            set({ person: "", level: "" });
                        }}
                      >
                        Add
                      </Button>
                    </div>
                  );
                })()}
              </div>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
