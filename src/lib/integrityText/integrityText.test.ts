import { describe, test } from "node:test";
import { ok, strictEqual } from "node:assert";
import { LANGS } from "../i18n/lang";
import {
  DEFAULT_INTEGRITY_SETTINGS,
  evaluateIntegrity,
  formatIntegrityReportText,
} from "../aptitudeIntegrity";
import { INTEGRITY_EN, INTEGRITY_TEXT } from "./index";

/** Calls every function with sample arguments, so each text is produced at least once. */
function render(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (typeof value === "function") {
    const fn = value as (...a: unknown[]) => unknown;
    const outs: string[] = [];
    // Numbers fit every text; the others cover the boolean and nullable arguments.
    for (const args of [
      [1, 1, 1],
      [2, 3, 4],
      [true, 30, 0],
      [false, null, 0],
      ["14s", 2, 5],
      [null, 1, 2],
    ]) {
      const out = fn(...args.slice(0, fn.length));
      if (typeof out === "string") outs.push(out);
    }
    return outs;
  }
  if (value && typeof value === "object") return Object.values(value).flatMap(render);
  return [];
}

describe("integrity texts", () => {
  test("every language has every text, none empty and none left in English", () => {
    const keys = Object.keys(INTEGRITY_EN).sort();
    const english = new Set(render(INTEGRITY_EN));
    for (const lang of LANGS) {
      const t = INTEGRITY_TEXT[lang];
      strictEqual(Object.keys(t).sort().join(), keys.join(), `${lang}: different keys`);
      strictEqual(
        Object.keys(t.events).sort().join(),
        Object.keys(INTEGRITY_EN.events).sort().join(),
        `${lang}: different events`,
      );
      for (const text of render(t)) {
        ok(text.trim().length > 0, `${lang}: empty text`);
        ok(!text.includes("undefined"), `${lang}: "${text}"`);
      }
      if (lang === "en") continue;
      // Short shared words (OK, INFO, Test: …) may be the same; whole sentences may not.
      const same = render(t).filter((x) => english.has(x) && x.split(" ").length > 3);
      strictEqual(same.length, 0, `${lang} still English: ${same.join(" | ")}`);
    }
  });

  test("the report is written in the language it is given", () => {
    const snap = {
      testName: "Personality",
      startedAt: 0,
      finishedAt: 60_000,
      settings: { ...DEFAULT_INTEGRITY_SETTINGS, enabled: true },
      fullscreenSupported: true,
      fullscreenEntered: true,
      events: [
        {
          id: "1",
          type: "tab_switch" as const,
          atMs: 5000,
          durationMs: 4000,
          questionIndex: 0,
          questionLabel: "Sivu 1",
        },
      ],
      questions: [],
    };
    const fi = INTEGRITY_TEXT.fi;
    const report = evaluateIntegrity(snap, fi);
    strictEqual(report.flags[0].title, fi.focusLossTitle(1));
    strictEqual(report.verdictLabel, fi.verdicts[report.verdict]);
    const text = formatIntegrityReportText(snap, report, undefined, fi);
    ok(text.startsWith(fi.textHeading));
    ok(text.includes(fi.events.tab_switch));
  });
});
