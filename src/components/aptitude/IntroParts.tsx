/* Pieces of the page before an aptitude test: the way back to the list of
   tests, the short facts, and the start button. */
import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { BTN_PRIMARY, MUTED } from "@/components/aptitude/PuzzleParts";
import { UI_EN, type UiText } from "@/components/aptitude/uiText";

export function BackLink({ text: t = UI_EN }: { text?: UiText }) {
  return (
    <Link
      to="/aptitude"
      className="inline-flex items-center gap-1.5 text-sm font-semibold text-foreground/70 hover:text-foreground"
    >
      <ArrowLeft className="h-4 w-4" aria-hidden />
      {t.allTests}
    </Link>
  );
}

export function Facts({ facts }: { facts: string[] }) {
  return (
    <ul className="mt-6 grid gap-2 text-[0.95rem] sm:grid-cols-2">
      {facts.map((t) => (
        <li key={t} className="flex items-center gap-2">
          <Check className="h-4 w-4 shrink-0 text-[#e86fa6]" strokeWidth={3} aria-hidden />
          {t}
        </li>
      ))}
    </ul>
  );
}

export function StartRow({
  onStart,
  disabled,
  minutes,
  text: t = UI_EN,
}: {
  onStart: () => void;
  disabled: boolean;
  minutes: number | null;
  /** What the row says; English by default. */
  text?: UiText;
}) {
  return (
    <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-4">
      <button type="button" onClick={onStart} disabled={disabled} className={BTN_PRIMARY}>
        {t.startTest}
        <ArrowRight className="h-4 w-4" aria-hidden />
      </button>
      {minutes !== null && <span className={`text-sm ${MUTED}`}>{t.timerStarts(minutes)}</span>}
    </div>
  );
}
