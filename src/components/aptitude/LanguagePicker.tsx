import { Languages } from "lucide-react";
import { LANG_NAMES, LANGS, isLang, type Lang } from "@/lib/i18n/lang";

/** The language choice before a test; `label` is "Language" in the chosen language. */
export function LanguagePicker({
  lang,
  setLang,
  label,
}: {
  lang: Lang;
  setLang: (lang: Lang) => void;
  label: string;
}) {
  return (
    <label className="inline-flex items-center gap-2 text-sm font-medium">
      <Languages className="h-4 w-4 text-foreground/60" aria-hidden />
      <span>{label}</span>
      <select
        value={lang}
        onChange={(e) => {
          if (isLang(e.target.value)) setLang(e.target.value);
        }}
        className="rounded-[8px] border border-border bg-background px-2.5 py-1.5 text-sm font-semibold focus:border-[#e86fa6] focus:outline-none"
      >
        {LANGS.map((l) => (
          <option key={l} value={l} lang={l}>
            {LANG_NAMES[l]}
          </option>
        ))}
      </select>
    </label>
  );
}
