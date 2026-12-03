import { describe, test } from "node:test";
import { deepStrictEqual } from "node:assert";
import { reportsBelow } from "./reportingLine";

const e = (supervisor_id: string, person_id: string) => ({ supervisor_id, person_id });
const sorted = (s: Set<string>) => [...s].sort();

describe("reporting line", () => {
  test("includes direct and indirect reports", () => {
    const edges = [
      e("ceo", "cto"),
      e("cto", "lead"),
      e("lead", "dev1"),
      e("lead", "dev2"),
      e("ceo", "cfo"),
    ];
    deepStrictEqual(sorted(reportsBelow(edges, "cto")), ["dev1", "dev2", "lead"]);
    deepStrictEqual(sorted(reportsBelow(edges, "ceo")), ["cfo", "cto", "dev1", "dev2", "lead"]);
  });

  test("nobody below a leaf, and not the people above", () => {
    const edges = [e("ceo", "cto"), e("cto", "dev")];
    deepStrictEqual(sorted(reportsBelow(edges, "dev")), []);
  });

  test("someone with two supervisors counts once, and a person never counts themselves", () => {
    const edges = [e("a", "b"), e("a", "c"), e("b", "d"), e("c", "d"), e("d", "a")];
    deepStrictEqual(sorted(reportsBelow(edges, "a")), ["b", "c", "d"]);
  });
});
