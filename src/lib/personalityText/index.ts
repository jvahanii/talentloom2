/**
 * The personality test in every language it can be taken in. English comes
 * from personalityTest.ts; the others are translations keyed by statement id.
 */
import type { Item } from "../personalityTest";
import { da } from "./da";
import { de } from "./de";
import { en } from "./en";
import { es } from "./es";
import { fi } from "./fi";
import { fr } from "./fr";
import { is } from "./is";
import { nb } from "./nb";
import { sv } from "./sv";
import type { Lang } from "../i18n/lang";
import type { PersonalityText } from "./types";

export type { PersonalityText } from "./types";

export const TEXTS: Record<Lang, PersonalityText> = { en, fi, sv, nb, da, is, de, es, fr };

/** A statement in the given language; English if it has no translation. */
export const statementText = (lang: Lang, item: Item) =>
  TEXTS[lang].statements[item.id] ?? item.text;
