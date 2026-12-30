import { useQuery } from "@tanstack/react-query";
import { useSession } from "@/lib/auth";
import { assistantAvailable } from "@/lib/workspace/agent.functions";

/**
 * Whether to show the assistant: only to superusers, and only where the server
 * can reach its language model. The server decides, and refuses questions from
 * anyone else.
 */
export function useAssistantAvailable(): { available: boolean; loading: boolean } {
  const { user, loading } = useSession();
  const { data, isLoading } = useQuery({
    queryKey: ["assistant-available", user?.id],
    enabled: !!user?.id,
    queryFn: () => assistantAvailable(),
    staleTime: Infinity,
    retry: false,
  });
  return { available: data?.available === true, loading: loading || isLoading };
}
