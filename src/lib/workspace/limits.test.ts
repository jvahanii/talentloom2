import { test } from "node:test";
import { strictEqual } from "node:assert";
import { dailyQuestions } from "./limits";

test("five questions a day, fifty for superusers", () => {
  strictEqual(dailyQuestions(false), 5);
  strictEqual(dailyQuestions(true), 50);
});
