import { MUTED } from "@/components/aptitude/PuzzleParts";
import { MAX_MINUTES, parseMinutes, type TimerChoice } from "@/components/aptitude/timing";
import { UI_EN, type UiText } from "@/components/aptitude/uiText";

/** The timer setting before a test: off by default, or a countdown from whole minutes. */
export function TimerSetting({
  timer,
  setTimer,
  hint,
  text: t = UI_EN,
}: {
  timer: TimerChoice;
  setTimer: (t: TimerChoice) => void;
  /** Said under the minutes, e.g. where the suggested time comes from. */
  hint: string;
  /** What the setting says; English by default. */
  text?: UiText;
}) {
  const invalid = timer.on && parseMinutes(timer.minutes) === null;
  return (
    <fieldset className="mt-8 rounded-[12px] border border-border bg-card px-4 py-4">
      <legend className="px-1 text-sm font-semibold">{t.timer}</legend>
      <label className="flex items-center gap-2 text-[0.95rem]">
        <input
          type="checkbox"
          checked={timer.on}
          onChange={(e) => setTimer({ ...timer, on: e.target.checked })}
          className="h-4 w-4 accent-[#e86fa6]"
        />
        {t.useTimer}
      </label>
      {timer.on ? (
        <div className="mt-3 pl-6">
          <div className="flex items-center gap-2">
            <input
              id="timer-minutes"
              type="number"
              inputMode="numeric"
              min={1}
              max={MAX_MINUTES}
              step={1}
              value={timer.minutes}
              onChange={(e) => setTimer({ ...timer, minutes: e.target.value })}
              aria-invalid={invalid}
              aria-describedby="timer-help"
              className={`w-20 rounded-[8px] border bg-background px-2.5 py-1.5 font-mono text-sm tabular-nums ${
                invalid ? "border-[#c2185b]" : "border-foreground/25"
              }`}
            />
            <label htmlFor="timer-minutes" className="text-[0.95rem]">
              {t.minutes}
            </label>
          </div>
          <p
            id="timer-help"
            className={`mt-2 text-sm ${invalid ? "text-[#c2185b] dark:text-[#ff8bbb]" : MUTED}`}
          >
            {invalid ? t.wholeMinutes(MAX_MINUTES) : `${t.countsDown} ${hint}`}
          </p>
        </div>
      ) : (
        <p className={`mt-2 pl-6 text-sm ${MUTED}`}>{t.noTimer}</p>
      )}
    </fieldset>
  );
}
