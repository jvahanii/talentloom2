import { test } from "node:test";
import { deepStrictEqual, strictEqual } from "node:assert";
import { sourceResults, titleMatches } from "./lookups";

test("a title matches when it holds every word asked for", () => {
  strictEqual(titleMatches("Senior Software Engineer", "senior engineer"), true);
  strictEqual(titleMatches("Software Engineer", "senior engineer"), false);
  strictEqual(titleMatches(null, "engineer"), false);
});

test("sources come best offer conversion first, hires counted as offers", () => {
  const rows = [
    { source: "LinkedIn", stage: "applied" },
    { source: "LinkedIn", stage: "offer" },
    { source: "Referral", stage: "hired" },
    { source: null, stage: "rejected" },
  ];
  deepStrictEqual(sourceResults(rows), [
    { source: "Referral", total: 1, offers: 1, hired: 1, offer_conversion_percent: 100 },
    { source: "LinkedIn", total: 2, offers: 1, hired: 0, offer_conversion_percent: 50 },
    { source: "unknown", total: 1, offers: 0, hired: 0, offer_conversion_percent: 0 },
  ]);
});
