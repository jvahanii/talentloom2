import { describe, test } from "node:test";
import { deepStrictEqual, ok, strictEqual } from "node:assert";
import { LANGS } from "../i18n/lang";
import { ITEMS, TRAITS } from "../personalityTest";
import { statementText, TEXTS } from "./index";

describe("personality test translations", () => {
  test("every language has every statement, and nothing else", () => {
    const ids = ITEMS.map((i) => i.id).sort();
    for (const lang of LANGS) {
      deepStrictEqual(Object.keys(TEXTS[lang].statements).sort(), ids, lang);
      for (const [id, text] of Object.entries(TEXTS[lang].statements))
        ok(text.trim().length > 5, `${lang} ${id}`);
    }
  });

  test("no translated statement is left in English", () => {
    for (const lang of LANGS.filter((l) => l !== "en"))
      for (const it of ITEMS) ok(statementText(lang, it) !== it.text, `${lang} ${it.id}`);
  });

  test("no two statements of a language are the same", () => {
    for (const lang of LANGS) {
      const texts = Object.values(TEXTS[lang].statements);
      strictEqual(new Set(texts).size, texts.length, lang);
    }
  });

  test("every language names every trait and the five answers", () => {
    for (const lang of LANGS) {
      for (const { id } of TRAITS) {
        const t = TEXTS[lang].traits[id];
        ok(t.name && t.low && t.high, `${lang} ${id}`);
      }
      strictEqual(new Set(TEXTS[lang].scale).size, 5, lang);
    }
  });
});
