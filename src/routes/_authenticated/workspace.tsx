import { createFileRoute, Navigate } from "@tanstack/react-router";
import { useCallback, useState } from "react";
import { LayoutGroup } from "framer-motion";
import { Viewport, type ChatTurn } from "@/components/workspace/Viewport";
import { AgentPrompt } from "@/components/workspace/AgentPrompt";
import { askAgent } from "@/lib/workspace/agent.functions";
import { useAssistantAvailable } from "@/lib/workspace/useAssistantAvailable";
import { chatHistory } from "@/lib/workspace/history";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { useOrg } from "@/lib/org";
import { todayIsoDate } from "@/lib/salaries";

export const Route = createFileRoute("/_authenticated/workspace")({
  head: () => ({ meta: [{ title: "Assistant — Talentloom" }] }),
  component: WorkspacePage,
});

/** Where the server has no language model, people land on the candidate flow. */
function WorkspacePage() {
  const { available, dailyLimit, loading } = useAssistantAvailable();
  if (loading) return <p className="text-sm text-muted-foreground">Loading…</p>;
  return available ? <Workspace dailyLimit={dailyLimit} /> : <Navigate to="/pipeline" replace />;
}

function makeId() {
  return "t_" + Math.random().toString(36).slice(2, 10);
}

function Workspace({ dailyLimit }: { dailyLimit: number }) {
  const { orgId } = useOrg();
  const [turns, setTurns] = useState<ChatTurn[]>([]);
  const [busy, setBusy] = useState(false);
  const ask = useServerFn(askAgent);

  const handleSubmit = useCallback(
    async (raw: string) => {
      const utterance = raw.trim();
      if (!utterance || busy || !orgId) return;

      const turnId = makeId();
      setTurns((prev) => [
        ...prev,
        { id: turnId, utterance, reply: "", pending: true, createdAt: Date.now() },
      ]);
      setBusy(true);

      // The turns before the one we just added.
      const history = chatHistory(turns);

      try {
        const out = await ask({
          data: { utterance, history, org_id: orgId, today: todayIsoDate() },
        });
        setTurns((prev) =>
          prev.map((t) => (t.id === turnId ? { ...t, reply: out.reply, pending: false } : t)),
        );
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Something went wrong";
        toast.error(msg);
        setTurns((prev) =>
          prev.map((t) =>
            t.id === turnId ? { ...t, reply: msg, pending: false, failed: true } : t,
          ),
        );
      } finally {
        setBusy(false);
      }
    },
    [ask, busy, turns, orgId],
  );

  return (
    <LayoutGroup>
      <div className="flex min-h-[calc(100dvh-5rem)] flex-col md:min-h-[calc(100dvh-6rem)]">
        <Viewport turns={turns} dailyLimit={dailyLimit} />
        <AgentPrompt onSubmit={handleSubmit} busy={busy} />
      </div>
    </LayoutGroup>
  );
}
