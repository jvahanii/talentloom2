/**
 * The languages the aptitude tests can be taken in, shared by every test that
 * has translations. The visitor's choice is kept in localStorage, so a
 * language chosen in one test is used in the others too.
 */
import { useCallback, useEffect, useState } from "react";

/** English, then the Nordic languages, then the rest: the order the choice lists them in. */
export const LANGS = ["en", "fi", "sv", "nb", "da", "is", "de", "es", "fr"] as const;
export type Lang = (typeof LANGS)[number];
export const DEFAULT_LANG: Lang = "en";

/** Each language's name in the language itself. */
export const LANG_NAMES: Record<Lang, string> = {
  en: "English",
  fi: "Suomi",
  sv: "Svenska",
  nb: "Norsk",
  da: "Dansk",
  is: "Íslenska",
  de: "Deutsch",
  es: "Español",
  fr: "Français",
};

export const isLang = (x: unknown): x is Lang =>
  typeof x === "string" && (LANGS as readonly string[]).includes(x);

const KEY = "talentloom.aptitude.lang";

/**
 * The chosen language and a setter that remembers it. Starts in English (the
 * page is the same on the server), then switches to the remembered choice.
 */
export function useAptitudeLang(): [Lang, (lang: Lang) => void] {
  const [lang, setLangState] = useState<Lang>(DEFAULT_LANG);
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(KEY);
      if (isLang(saved)) setLangState(saved);
    } catch {
      // Storage can be blocked; English then.
    }
  }, []);
  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    try {
      window.localStorage.setItem(KEY, next);
    } catch {
      // Not remembered, but still used on this page.
    }
  }, []);
  return [lang, setLang];
}
