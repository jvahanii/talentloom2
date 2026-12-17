import { describe, test } from "node:test";
import { deepStrictEqual, strictEqual } from "node:assert";
import { nextLevel } from "./adaptiveLevel";

const LEVELS = [1, 2, 3, 4];

describe("adaptive level", () => {
  test("starts at the easiest level", () => {
    strictEqual(nextLevel(LEVELS, null, false), 1);
  });

  test("goes up after a right answer and down after a wrong one, within the ends", () => {
    const answers = [true, true, true, true, false, true, false, false, false, false];
    const path: number[] = [];
    let level: number | null = null;
    for (const right of [false, ...answers]) {
      level = nextLevel(LEVELS, level, right);
      path.push(level);
    }
    deepStrictEqual(path, [1, 2, 3, 4, 4, 3, 4, 3, 2, 1, 1]);
  });
});
