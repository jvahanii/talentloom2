import { test } from "node:test";
import { strictEqual } from "node:assert";
import { safeReturnPath } from "./safe-return-path";

test("only paths on this site are accepted", () => {
  strictEqual(safeReturnPath("/apply"), "/apply");
  strictEqual(safeReturnPath("/apply/position/abc?x=1"), "/apply/position/abc?x=1");
  const bad = [
    "//evil.example/x",
    String.raw`/\evil.example`,
    "https://evil.example",
    "evil.example",
    "javascript:alert(1)",
    "",
    undefined,
    5,
  ];
  for (const value of bad) strictEqual(safeReturnPath(value), undefined);
});

test("tabs and line breaks can't lead to another site", () => {
  // Browsers drop them from a URL, which turns these into "//evil.example".
  for (const value of [
    "/\t/evil.example",
    "/\n/evil.example",
    "/\r\n/evil.example",
    "/\t\\evil.example",
  ]) {
    strictEqual(safeReturnPath(value), undefined);
  }
});

test("a path keeps its search and hash, read as the browser reads it", () => {
  strictEqual(safeReturnPath("/docs#skills"), "/docs#skills");
  strictEqual(safeReturnPath("/test-packages?tab=practice"), "/test-packages?tab=practice");
  strictEqual(safeReturnPath("/apply?q=a b"), "/apply?q=a%20b");
  strictEqual(safeReturnPath("/sk\tills"), "/skills");
});
