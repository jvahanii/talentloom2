/** What one request may carry; askAgent refuses more. */
export const MAX_HISTORY_MESSAGES = 20;
export const MAX_MESSAGE_LENGTH = 4000;

export type ChatMessage = { role: "user" | "assistant"; content: string };

/**
 * The earlier conversation to send along with a new question: the latest
 * answered turns, cut to what askAgent accepts. Questions that failed are left
 * out, so an error text is never passed off as the assistant's answer.
 */
export function chatHistory(
  turns: { utterance: string; reply: string; failed?: boolean }[],
): ChatMessage[] {
  return turns
    .filter((t) => t.reply && !t.failed)
    .flatMap((t): ChatMessage[] => [
      { role: "user", content: t.utterance.slice(0, MAX_MESSAGE_LENGTH) },
      { role: "assistant", content: t.reply.slice(0, MAX_MESSAGE_LENGTH) },
    ])
    .slice(-MAX_HISTORY_MESSAGES);
}
