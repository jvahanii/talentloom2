/**
 * The reading comprehension test in every language it can be taken in.
 * English comes from readingTest.ts; the others are translations keyed by
 * text and statement ids.
 */
import type { Lang } from "../i18n/lang";
import type { Passage } from "../readingTest";
import { da } from "./da";
import { de } from "./de";
import { en } from "./en";
import { es } from "./es";
import { fi } from "./fi";
import { fr } from "./fr";
import { is } from "./is";
import { nb } from "./nb";
import { sv } from "./sv";
import type { ReadingText } from "./types";

export type { ReadingText } from "./types";

export const READING_TEXT: Record<Lang, ReadingText> = { en, fi, sv, nb, da, is, de, es, fr };

/** A text and its statements in the given language; English where a translation is missing. */
export function translatePassage(lang: Lang, p: Passage): Passage {
  const t = READING_TEXT[lang];
  const own = t.passages[p.id];
  return {
    ...p,
    title: own?.title ?? p.title,
    paragraphs: own?.paragraphs ?? p.paragraphs,
    statements: p.statements.map((s) => ({
      ...s,
      text: t.statements[s.id]?.text ?? s.text,
      why: t.statements[s.id]?.why ?? s.why,
    })),
  };
}
