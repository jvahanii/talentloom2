/**
 * The anti-cheat mode's texts in every language the aptitude tests can be
 * taken in. A test passes `INTEGRITY_TEXT[lang]` to the anti-cheat parts;
 * without it they speak English.
 */
import type { Lang } from "../i18n/lang";
import { da } from "./da";
import { de } from "./de";
import { en } from "./en";
import { es } from "./es";
import { fi } from "./fi";
import { fr } from "./fr";
import { is } from "./is";
import { nb } from "./nb";
import { sv } from "./sv";
import type { IntegrityText } from "./types";

export type { IntegrityText } from "./types";

export const INTEGRITY_TEXT: Record<Lang, IntegrityText> = { en, fi, sv, nb, da, is, de, es, fr };
export const INTEGRITY_EN = en;
