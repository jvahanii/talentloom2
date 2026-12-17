import { test } from "node:test";
import { deepStrictEqual, ok, strictEqual } from "node:assert";
import { LANGS } from "../i18n/lang";
import { PASSAGES } from "../readingTest";
import { READING_TEXT, translatePassage } from "./index";

const passageIds = PASSAGES.map((p) => p.id).sort();
const statementIds = PASSAGES.flatMap((p) => p.statements.map((s) => s.id)).sort();

test("every text and statement has a stable, unique id", () => {
  strictEqual(new Set(passageIds).size, PASSAGES.length);
  strictEqual(new Set(statementIds).size, statementIds.length);
  deepStrictEqual(PASSAGES[0].statements[0].id, `${PASSAGES[0].id}1`);
});

test("every language has every text and statement, and nothing else", () => {
  for (const lang of LANGS) {
    const t = READING_TEXT[lang];
    deepStrictEqual(Object.keys(t.passages).sort(), passageIds, lang);
    deepStrictEqual(Object.keys(t.statements).sort(), statementIds, lang);
    for (const p of PASSAGES) {
      strictEqual(t.passages[p.id].paragraphs.length, p.paragraphs.length, `${lang} ${p.id}`);
    }
  }
});

test("translations are not left in English", () => {
  for (const lang of LANGS) {
    if (lang === "en") continue;
    const t = READING_TEXT[lang];
    for (const p of PASSAGES) {
      ok(t.passages[p.id].title !== p.title, `${lang} ${p.id} title`);
      for (const s of p.statements) ok(t.statements[s.id].text !== s.text, `${lang} ${s.id}`);
    }
    ok(
      t.verdicts.every((v, i) => v !== READING_TEXT.en.verdicts[i]),
      `${lang} verdicts`,
    );
  }
});

test("a translated text keeps the answers", () => {
  const p = translatePassage("fi", PASSAGES[0]);
  deepStrictEqual(
    p.statements.map((s) => s.verdict),
    PASSAGES[0].statements.map((s) => s.verdict),
  );
  ok(p.title !== PASSAGES[0].title);
});
