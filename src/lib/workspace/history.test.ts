import { describe, test } from "node:test";
import { deepStrictEqual, strictEqual } from "node:assert";
import { chatHistory, MAX_HISTORY_MESSAGES, MAX_MESSAGE_LENGTH } from "./history";

const turn = (n: number) => ({ utterance: `q${n}`, reply: `a${n}` });

describe("chatHistory", () => {
  test("keeps the latest turns and starts with a question", () => {
    const history = chatHistory(Array.from({ length: 15 }, (_, i) => turn(i)));
    strictEqual(history.length, MAX_HISTORY_MESSAGES);
    deepStrictEqual(history[0], { role: "user", content: "q5" });
    deepStrictEqual(history.at(-1), { role: "assistant", content: "a14" });
  });

  test("cuts long answers to what the server accepts", () => {
    const history = chatHistory([{ utterance: "q", reply: "x".repeat(MAX_MESSAGE_LENGTH + 50) }]);
    strictEqual(history[1].content.length, MAX_MESSAGE_LENGTH);
  });

  test("leaves out unanswered and failed questions", () => {
    const history = chatHistory([
      turn(1),
      { utterance: "pending", reply: "" },
      { utterance: "broke", reply: "Something went wrong", failed: true },
    ]);
    deepStrictEqual(history, [
      { role: "user", content: "q1" },
      { role: "assistant", content: "a1" },
    ]);
  });
});
