import { useQuery } from "@tanstack/react-query";
import { useSession } from "@/lib/auth";
import { assistantAvailable } from "@/lib/workspace/agent.functions";
import { DAILY_QUESTIONS } from "@/lib/workspace/limits";

/**
 * Whether to show the assistant: to everyone signed in, where the server can
 * reach its language model. Also how many questions a day the person may ask;
 * the server counts them.
 */
export function useAssistantAvailable(): {
  available: boolean;
  dailyLimit: number;
  loading: boolean;
} {
  const { user, loading } = useSession();
  const { data, isLoading } = useQuery({
    queryKey: ["assistant-available", user?.id],
    enabled: !!user?.id,
    queryFn: () => assistantAvailable(),
    staleTime: Infinity,
    retry: false,
  });
  return {
    available: data?.available === true,
    dailyLimit: data?.dailyLimit ?? DAILY_QUESTIONS,
    loading: loading || isLoading,
  };
}
