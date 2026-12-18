/* The pictures of the serpentine sequence test: the winding row on its board, the
   eight choices, and the figures themselves. Everything is drawn from one
   list of paths, as <svg> normally and onto a <canvas> in anti-cheat mode, so
   no figure's geometry sits in the page then. The board stays white with
   black lines in dark mode too: the figures' colours are part of the puzzle. */
import { useEffect, useRef, useSyncExternalStore } from "react";
import { Check, X } from "lucide-react";
import type { Bead, BeadColor, BeadShape, SerpentinePuzzle } from "@/lib/serpentineSequence";

export const OPTION_LETTERS = ["A", "B", "C", "D", "E", "F", "G", "H"];

type Op =
  | { kind: "path"; d: string; fill?: string; stroke?: string; width?: number; dash?: number[] }
  | { kind: "text"; x: number; y: number; text: string; size: number; color: string };

const INK = "#1c1c1c";
const PINK = "#e86fa6";
const PAINT: Record<BeadColor, string> = {
  pink: "#e0167f",
  turquoise: "#1ec8bd",
  black: "#151515",
  white: "#ffffff",
  grey: "#8f8f8f",
};
/** The dot shows white on dark figures and black on light ones. */
const DOT: Record<BeadColor, string> = {
  pink: "#ffffff",
  turquoise: INK,
  black: "#ffffff",
  white: INK,
  grey: INK,
};
/** A figure's radius in board units by size; a line of the board is 100 units apart. */
const RADII = [15, 23, 32];

const f = (n: number) => n.toFixed(1);
const closed = (pts: [number, number][]) => `M${pts.map(([x, y]) => `${f(x)} ${f(y)}`).join("L")}Z`;

/** Points around (x, y) at the radius the function gives for each angle. */
function polar(x: number, y: number, r: (a: number) => number, steps = 96) {
  return closed(
    Array.from({ length: steps }, (_, i) => {
      const a = (i / steps) * Math.PI * 2;
      const d = r(a);
      return [x + d * Math.cos(a), y + d * Math.sin(a)] as [number, number];
    }),
  );
}

/** Alternating outer and inner points: a star or a cog. */
function spikes(x: number, y: number, n: number, outer: number, inner: number) {
  return closed(
    Array.from({ length: n * 2 }, (_, i) => {
      const a = -Math.PI / 2 + (i * Math.PI) / n;
      const d = i % 2 === 0 ? outer : inner;
      return [x + d * Math.cos(a), y + d * Math.sin(a)] as [number, number];
    }),
  );
}

function roundRect(x: number, y: number, w: number, h: number, r: number) {
  return `M${f(x + r)} ${f(y)}H${f(x + w - r)}A${f(r)} ${f(r)} 0 0 1 ${f(x + w)} ${f(y + r)}V${f(
    y + h - r,
  )}A${f(r)} ${f(r)} 0 0 1 ${f(x + w - r)} ${f(y + h)}H${f(x + r)}A${f(r)} ${f(r)} 0 0 1 ${f(
    x,
  )} ${f(y + h - r)}V${f(y + r)}A${f(r)} ${f(r)} 0 0 1 ${f(x + r)} ${f(y)}Z`;
}

const circle = (x: number, y: number, r: number) =>
  `M${f(x - r)} ${f(y)}A${f(r)} ${f(r)} 0 1 0 ${f(x + r)} ${f(y)}A${f(r)} ${f(r)} 0 1 0 ${f(
    x - r,
  )} ${f(y)}Z`;

function outline(shape: BeadShape, x: number, y: number, r: number): string {
  switch (shape) {
    case "circle":
      return circle(x, y, r * 0.95);
    case "hexagon":
      return closed(
        Array.from({ length: 6 }, (_, i) => {
          const a = (i * Math.PI) / 3;
          return [x + r * 1.05 * Math.cos(a), y + r * 0.95 * Math.sin(a)] as [number, number];
        }),
      );
    case "square":
      return roundRect(x - r * 0.85, y - r * 0.85, r * 1.7, r * 1.7, r * 0.2);
    case "oval":
      return roundRect(x - r * 0.55, y - r, r * 1.1, r * 2, r * 0.55);
    case "flower":
      return polar(x, y, (a) => r * (0.5 + 0.5 * Math.pow(Math.abs(Math.cos(2 * a)), 0.45)));
    case "star":
      return spikes(x, y, 6, r * 1.05, r * 0.58);
    case "cog":
      return spikes(x, y, 8, r, r * 0.78);
    case "rosette":
      return polar(x, y, (a) => r * (0.9 + 0.1 * Math.cos(10 * a)));
  }
}

function beadOps(b: Bead, x: number, y: number): Op[] {
  const r = RADII[b.size];
  const ops: Op[] = [
    { kind: "path", d: outline(b.shape, x, y, r), fill: PAINT[b.color], stroke: INK, width: 1.8 },
  ];
  if (b.dot) {
    ops.push({ kind: "path", d: circle(x, y, Math.max(3.6, r * 0.24)), fill: DOT[b.color] });
  }
  return ops;
}

/* ---------- The board ---------- */

const LINE = 100;
const PAD = 62;
const TURN = LINE / 2;

/* `cols` is how many figures a line of the board holds. The rule lives in the
   order of the figures, not in the lines, so a phone winds the same row in
   shorter lines to draw the figures larger. */
function boardSize(p: SerpentinePuzzle, cols: number) {
  const rows = Math.ceil((p.shown.length + p.missing.length) / cols);
  return { rows, width: PAD * 2 + cols * 100, height: 62 * 2 + (rows - 1) * LINE };
}

function place(cols: number, i: number): [number, number] {
  const row = Math.floor(i / cols);
  const c = i % cols;
  const col = row % 2 === 0 ? c : cols - 1 - c;
  return [PAD + 50 + col * 100, 62 + row * LINE];
}

function boardOps(
  p: SerpentinePuzzle,
  cols: number,
  filled: (Bead | null)[],
  active: number | null,
): Op[] {
  const { rows, width } = boardSize(p, cols);
  const left = PAD;
  const right = width - PAD;
  // The line: in at the top left, winding down, out with an arrow at the end.
  let d = `M14 62H${right}`;
  for (let r = 1; r < rows; r++) {
    const y = 62 + r * LINE;
    d +=
      r % 2 === 1
        ? `A${TURN} ${TURN} 0 0 1 ${right} ${y}H${r === rows - 1 ? left - 34 : left}`
        : `A${TURN} ${TURN} 0 0 0 ${left} ${y}H${r === rows - 1 ? right + 34 : right}`;
  }
  if (rows === 1) d = `M14 62H${right + 34}`;
  const lastY = 62 + (rows - 1) * LINE;
  const toLeft = (rows - 1) % 2 === 1;
  const tip = toLeft ? left - 44 : right + 44;
  const back = toLeft ? 12 : -12;
  const ops: Op[] = [
    { kind: "path", d, stroke: INK, width: 3 },
    // The way in, and the arrow out.
    { kind: "path", d: "M8 52L18 62L8 72", stroke: INK, width: 3 },
    {
      kind: "path",
      d: `M${tip} ${lastY}L${tip + back} ${lastY - 7}L${tip + back} ${lastY + 7}Z`,
      fill: INK,
      stroke: INK,
      width: 1.5,
    },
  ];
  p.shown.forEach((b, i) => ops.push(...beadOps(b, ...place(cols, i))));
  p.missing.forEach((_, k) => {
    const [x, y] = place(cols, p.shown.length + k);
    const bead = filled[k];
    const on = active === k;
    ops.push({
      kind: "path",
      d: roundRect(x - 38, y - 38, 76, 76, 12),
      fill: on ? "#fde3ee" : "#ffffff",
      stroke: PINK,
      width: on ? 3.5 : 2,
      dash: bead ? undefined : [7, 5],
    });
    if (bead) ops.push(...beadOps(bead, x, y));
    else ops.push({ kind: "text", x, y: y + 1, text: "?", size: 30, color: "#9a9a9a" });
    if (p.missing.length > 1) {
      ops.push({ kind: "text", x: x + 27, y: y - 27, text: String(k + 1), size: 13, color: PINK });
    }
  });
  return ops;
}

/* ---------- Drawing ---------- */

function SvgOps({ ops, width, height }: { ops: Op[]; width: number; height: number }) {
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="block h-auto w-full"
      aria-hidden
      focusable="false"
    >
      {ops.map((op, i) =>
        op.kind === "path" ? (
          <path
            key={i}
            d={op.d}
            fill={op.fill ?? "none"}
            stroke={op.stroke ?? "none"}
            strokeWidth={op.width}
            strokeDasharray={op.dash?.join(" ")}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        ) : (
          <text
            key={i}
            x={op.x}
            y={op.y}
            fill={op.color}
            fontSize={op.size}
            fontWeight={700}
            fontFamily="ui-monospace, monospace"
            textAnchor="middle"
            dominantBaseline="central"
          >
            {op.text}
          </text>
        ),
      )}
    </svg>
  );
}

function CanvasOps({ ops, width, height }: { ops: Op[]; width: number; height: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const draw = () => {
      const scale = (canvas.clientWidth / width) * Math.min(window.devicePixelRatio || 1, 3);
      canvas.width = Math.max(1, Math.round(width * scale));
      canvas.height = Math.max(1, Math.round(height * scale));
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      ctx.clearRect(0, 0, width, height);
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      for (const op of ops) {
        if (op.kind === "path") {
          const path = new Path2D(op.d);
          if (op.fill) {
            ctx.fillStyle = op.fill;
            ctx.fill(path);
          }
          if (op.stroke) {
            ctx.strokeStyle = op.stroke;
            ctx.lineWidth = op.width ?? 1;
            ctx.setLineDash(op.dash ?? []);
            ctx.stroke(path);
          }
        } else {
          ctx.fillStyle = op.color;
          ctx.font = `700 ${op.size}px ui-monospace, monospace`;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(op.text, op.x, op.y);
        }
      }
    };
    draw();
    const observer = new ResizeObserver(draw);
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [ops, width, height]);
  return (
    <canvas
      ref={ref}
      aria-hidden
      onContextMenu={(e) => e.preventDefault()}
      style={{ aspectRatio: `${width} / ${height}` }}
      className="pointer-events-none block w-full select-none"
    />
  );
}

function Drawing(props: { ops: Op[]; width: number; height: number; protectedCanvas: boolean }) {
  return props.protectedCanvas ? <CanvasOps {...props} /> : <SvgOps {...props} />;
}

/* ---------- What the pages use ---------- */

/** Figures on a line of the board on a phone. */
const PHONE_COLS = 4;
const PHONE = "(max-width: 639px)";

/** Whether the screen is phone-narrow; false on the server, then the browser's answer. */
function usePhone() {
  return useSyncExternalStore(
    (change) => {
      const query = window.matchMedia(PHONE);
      query.addEventListener("change", change);
      return () => query.removeEventListener("change", change);
    },
    () => window.matchMedia(PHONE).matches,
    () => false,
  );
}

/** The winding row. The gaps show the figures chosen for them, or a question mark. */
export function SerpentineBoard({
  puzzle,
  filled,
  active = null,
  label,
  protectedCanvas = false,
  className = "",
}: {
  puzzle: SerpentinePuzzle;
  filled: (Bead | null)[];
  /** The gap the next choice goes to, outlined more strongly. */
  active?: number | null;
  label: string;
  protectedCanvas?: boolean;
  className?: string;
}) {
  const cols = usePhone() ? Math.min(PHONE_COLS, puzzle.perRow) : puzzle.perRow;
  const { width, height } = boardSize(puzzle, cols);
  return (
    <div
      role="img"
      aria-label={label}
      className={`rounded-[14px] border border-foreground/25 bg-white p-1.5 sm:p-3 ${className}`}
    >
      <Drawing
        ops={boardOps(puzzle, cols, filled, active)}
        width={width}
        height={height}
        protectedCanvas={protectedCanvas}
      />
    </div>
  );
}

/** One figure on its own, as in a choice or an answer slot. */
export function BeadPicture({
  bead,
  protectedCanvas = false,
}: {
  bead: Bead;
  protectedCanvas?: boolean;
}) {
  return (
    <Drawing
      ops={beadOps(bead, 50, 50)}
      width={100}
      height={100}
      protectedCanvas={protectedCanvas}
    />
  );
}

/**
 * The eight choices. `picked` says which gap each choice was picked for; with
 * `reveal`, the right ones are marked with their gap and wrong picks crossed.
 */
export function SerpentineChoices({
  puzzle,
  picked,
  onChoose,
  reveal = false,
  protectedCanvas = false,
  className = "",
}: {
  puzzle: SerpentinePuzzle;
  picked: (number | null)[];
  onChoose?: (i: number) => void;
  reveal?: boolean;
  protectedCanvas?: boolean;
  className?: string;
}) {
  const two = puzzle.missing.length > 1;
  const slotsOf = (list: (number | null)[], i: number) =>
    list.flatMap((o, k) => (o === i ? [k] : []));
  return (
    <div className={`grid grid-cols-4 gap-2 sm:gap-2.5 ${className}`}>
      {puzzle.options.map((bead, i) => {
        const rightFor = slotsOf(puzzle.answer, i);
        const pickedFor = slotsOf(picked, i);
        const right = reveal && rightFor.length > 0;
        const wrongPick = reveal && pickedFor.some((k) => puzzle.answer[k] !== i);
        const isPicked = !reveal && pickedFor.length > 0;
        const look = right
          ? "border-emerald-600 ring-2 ring-emerald-600/40"
          : wrongPick
            ? "border-[#c2185b] ring-2 ring-[#e86fa6]/50"
            : isPicked
              ? "border-[#e86fa6] ring-2 ring-[#e86fa6]"
              : "border-border";
        const tag = (ks: number[]) => (two ? ks.map((k) => k + 1).join(" & ") : "");
        const body = (
          <>
            <span className="absolute top-1 left-1.5 font-mono text-[0.7rem] font-bold text-black/55">
              {OPTION_LETTERS[i]}
            </span>
            {isPicked && two && (
              <span className="absolute top-1 right-1.5 font-mono text-[0.7rem] font-bold text-[#c2185b]">
                {tag(pickedFor)}
              </span>
            )}
            {right && (
              <span className="absolute top-1 right-1 inline-flex items-center gap-0.5 font-mono text-[0.7rem] font-bold text-emerald-700">
                {tag(rightFor)}
                <Check className="h-3.5 w-3.5" strokeWidth={3} aria-label="Right answer" />
              </span>
            )}
            {wrongPick && !right && (
              <X
                className="absolute top-1 right-1 h-3.5 w-3.5 text-[#c2185b]"
                strokeWidth={3}
                aria-label="Your answer"
              />
            )}
            <BeadPicture bead={bead} protectedCanvas={protectedCanvas} />
          </>
        );
        const box = `relative aspect-square rounded-[10px] border bg-white p-[6%] ${look}`;
        return onChoose ? (
          <button
            key={i}
            type="button"
            onClick={() => onChoose(i)}
            aria-pressed={isPicked}
            aria-label={`Choice ${OPTION_LETTERS[i]}`}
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
