/* The parts the aptitude tests share: styles, the grid of pictures, the
   choices, the explanation of an answer, and the clock. */
import { Check, X } from "lucide-react";
import { PuzzleFigure } from "@/components/aptitude/PuzzleFigure";
import { describeCell, type Puzzle } from "@/lib/reasoningTest";
import { LETTERS } from "@/components/aptitude/timing";

export const LABEL = "font-mono text-xs font-bold uppercase tracking-[0.12em] text-foreground/60";
export const MUTED = "text-foreground/70";
export const BTN_PRIMARY =
  "inline-flex items-center gap-2 rounded-[10px] border border-[#e86fa6] bg-primary px-5 py-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-[#ff8bbb] disabled:opacity-50";
export const BTN_SECONDARY =
  "inline-flex items-center gap-2 rounded-[10px] border border-foreground/20 bg-card px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:border-foreground/50 disabled:opacity-40 disabled:hover:border-foreground/20";
/** The buttons under the choices: three must fit in a row in the narrow column. */
export const BTN_NAV = BTN_SECONDARY.replace("px-4", "px-3").replace("gap-2", "gap-1.5");
/* The grid and the choices are laid out alike, so at the same width their
   pictures are the same size and sizes can be compared between them. */
export const PICTURE_GRID = "grid w-full grid-cols-3 gap-2.5 sm:gap-3";
export const PICTURE_BOX = "relative aspect-square rounded-[10px] border bg-card p-[12%]";
/** The width of a grid or a set of choices in the test, the example and the review. */
export const TEST_WIDTH = "max-w-[22rem]";
export const SMALL_WIDTH = "max-w-[17rem]";

/** The grid of nine; the missing picture shows the chosen answer, or a question mark. */
export function Matrix({
  puzzle,
  filled,
  className = "",
  label,
  protectedCanvas = false,
}: {
  puzzle: Puzzle;
  filled: number | null;
  className?: string;
  label?: string;
  protectedCanvas?: boolean;
}) {
  return (
    <div
      role="img"
      aria-label={label ?? "Three rows of three pictures, the last picture missing"}
      className={`${PICTURE_GRID} ${className}`}
    >
      {puzzle.cells.map((cell, i) => {
        const last = i === 8;
        return (
          <div
            key={i}
            className={`${PICTURE_BOX} ${last ? "border-dashed border-[#e86fa6] bg-primary/15" : "border-foreground/25"}`}
          >
            {!last ? (
              <PuzzleFigure
                cell={cell}
                className="h-full w-full"
                protectedCanvas={protectedCanvas}
              />
            ) : filled !== null ? (
              <PuzzleFigure
                cell={puzzle.options[filled]}
                className="h-full w-full"
                protectedCanvas={protectedCanvas}
              />
            ) : (
              <span className="grid h-full w-full place-items-center font-mono text-3xl font-bold text-foreground/40">
                ?
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}

/** The six choices. With `reveal`, marks the right one (and a wrong pick). */
export function Choices({
  puzzle,
  chosen,
  onChoose,
  reveal = false,
  className = "",
  protectedCanvas = false,
}: {
  puzzle: Puzzle;
  chosen: number | null;
  onChoose?: (i: number) => void;
  reveal?: boolean;
  className?: string;
  protectedCanvas?: boolean;
}) {
  return (
    <div className={`${PICTURE_GRID} ${className}`}>
      {puzzle.options.map((cell, i) => {
        const right = reveal && i === puzzle.answer;
        const wrongPick = reveal && i === chosen && chosen !== puzzle.answer;
        const picked = !reveal && i === chosen;
        const look = right
          ? "border-emerald-600 ring-2 ring-emerald-600/40"
          : wrongPick
            ? "border-[#c2185b] ring-2 ring-[#e86fa6]/50"
            : picked
              ? "border-[#e86fa6] bg-primary/20 ring-2 ring-[#e86fa6]"
              : "border-border";
        const body = (
          <>
            <span className="absolute top-1.5 left-2 font-mono text-xs font-bold text-foreground/55">
              {LETTERS[i]}
            </span>
            {right && (
              <Check
                className="absolute top-1.5 right-1.5 h-4 w-4 text-emerald-600"
                strokeWidth={3}
                aria-label="Right answer"
              />
            )}
            {wrongPick && (
              <X
                className="absolute top-1.5 right-1.5 h-4 w-4 text-[#c2185b]"
                strokeWidth={3}
                aria-label="Your answer"
              />
            )}
            <PuzzleFigure cell={cell} className="h-full w-full" protectedCanvas={protectedCanvas} />
          </>
        );
        const box = `${PICTURE_BOX} ${look}`;
        return onChoose ? (
          <button
            key={i}
            type="button"
            onClick={() => onChoose(i)}
            aria-pressed={picked}
            aria-label={`Choice ${LETTERS[i]}`}
            className={`${box} transition-colors hover:border-foreground/50`}
          >
            {body}
          </button>
        ) : (
          <div key={i} className={box}>
            {body}
          </div>
        );
      })}
    </div>
  );
}

/** Why the answer is right: the rules, and the picture they lead to. */
export function Explanation({ puzzle, className = "" }: { puzzle: Puzzle; className?: string }) {
  const letter = LETTERS[puzzle.answer];
  return (
    <div className={`text-sm leading-relaxed ${className}`}>
      <p className="font-semibold">Why {letter} is right</p>
      <ul className={`mt-1 list-disc space-y-1 pl-5 ${MUTED}`}>
        {puzzle.rules.map((r) => (
          <li key={r}>{r}</li>
        ))}
      </ul>
      <p className="mt-2">
        So the missing picture has {describeCell(puzzle.options[puzzle.answer])}. Only {letter} has
        that; every other choice breaks at least one of the rules.
      </p>
    </div>
  );
}
