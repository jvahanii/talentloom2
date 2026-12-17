import { useId } from "react";
import { LINE_SEGMENTS, SHAPES, type Cell, type ShapesCell } from "@/lib/reasoningTest";

/** Where one to four shapes go in a 100 × 100 picture. */
const LAYOUTS: [number, number][][] = [
  [[50, 50]],
  [
    [27, 50],
    [73, 50],
  ],
  [
    [50, 30],
    [30, 69],
    [70, 69],
  ],
  [
    [30, 30],
    [70, 30],
    [30, 70],
    [70, 70],
  ],
];
const RADII = [7, 10.5, 14];
const STROKE = 2.5;

function polygon(n: number, cx: number, cy: number, r: number, startDeg: number) {
  return Array.from({ length: n }, (_, i) => {
    const a = ((startDeg + (360 / n) * i) * Math.PI) / 180;
    return `${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`;
  }).join(" ");
}

function Shape({ cell, x, y, fill }: { cell: ShapesCell; x: number; y: number; fill: string }) {
  const r = RADII[cell.size] * cell.scale;
  const paint = {
    fill: fill === "grey" ? "currentColor" : fill === "white" ? "none" : fill,
    fillOpacity: fill === "grey" ? 0.35 : 1,
    stroke: "currentColor",
    strokeWidth: STROKE,
    strokeLinejoin: "round" as const,
  };
  switch (SHAPES[cell.shape]) {
    case "circle":
      return <circle cx={x} cy={y} r={r} {...paint} />;
    case "square":
      return (
        <rect x={x - r * 0.88} y={y - r * 0.88} width={r * 1.76} height={r * 1.76} {...paint} />
      );
    case "triangle":
      return <polygon points={polygon(3, x, y + r * 0.15, r * 1.2, -90)} {...paint} />;
    case "diamond":
      return <polygon points={polygon(4, x, y, r * 1.2, -90)} {...paint} />;
    case "pentagon":
      return <polygon points={polygon(5, x, y + r * 0.05, r * 1.1, -90)} {...paint} />;
    case "hexagon":
      return <polygon points={polygon(6, x, y, r * 1.08, 0)} {...paint} />;
  }
}

/** One picture of a puzzle. Drawn in currentColor, so it follows the text colour and dark mode. */
export function PuzzleFigure({ cell, className }: { cell: Cell; className?: string }) {
  const hatch = `hatch-${useId().replace(/[^a-zA-Z0-9-]/g, "")}`;
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden focusable="false">
      {cell.kind === "shapes" && (
        <>
          <defs>
            <pattern
              id={hatch}
              width="5"
              height="5"
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(45)"
            >
              <line x1="0" y1="0" x2="0" y2="5" stroke="currentColor" strokeWidth="2" />
            </pattern>
          </defs>
          {LAYOUTS[cell.count - 1].map(([x, y], i) => (
            <Shape
              key={i}
              cell={cell}
              x={x}
              y={y}
              fill={["white", "grey", "currentColor", `url(#${hatch})`][cell.fill]}
            />
          ))}
        </>
      )}
      {cell.kind === "dial" && <Dial hand={cell.hand} dot={cell.dot} rim={cell.rim} />}
      {cell.kind === "tiles" && <Tiles black={cell.black} />}
      {cell.kind === "dots" && (
        <>
          {[25, 50, 75].flatMap((x) =>
            [25, 50, 75].map((y) => (
              <circle key={`${x}-${y}`} cx={x} cy={y} r={1.6} fill="currentColor" opacity={0.25} />
            )),
          )}
          {Array.from({ length: 9 }, (_, i) =>
            cell.dots & (1 << i) ? (
              <rect
                key={i}
                x={25 * (1 + (i % 3)) - 9}
                y={25 * (1 + Math.floor(i / 3)) - 9}
                width={18}
                height={18}
                fill="currentColor"
              />
            ) : null,
          )}
        </>
      )}
      {cell.kind === "lines" && (
        <>
          {[20, 50, 80].flatMap((x) =>
            [20, 50, 80].map((y) => (
              <circle key={`${x}-${y}`} cx={x} cy={y} r={1.6} fill="currentColor" opacity={0.25} />
            )),
          )}
          {LINE_SEGMENTS.map(([x1, y1, x2, y2], i) =>
            cell.segments & (1 << i) ? (
              <line
                key={i}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke="currentColor"
                strokeWidth={4}
                strokeLinecap="round"
              />
            ) : null,
          )}
        </>
      )}
    </svg>
  );
}

/* The corners and edge middles of a tile, clockwise from the middle of the top edge. */
const TILE_POINTS: [number, number][] = [
  [50, 14],
  [86, 14],
  [86, 50],
  [86, 86],
  [50, 86],
  [14, 86],
  [14, 50],
  [14, 14],
];

/** A square of eight triangles meeting in the middle, black where `black` has a bit. */
function Tiles({ black }: { black: number }) {
  return (
    <g>
      {TILE_POINTS.map(([x, y], i) => {
        if (!(black & (1 << i))) return null;
        const [x2, y2] = TILE_POINTS[(i + 1) % 8];
        return (
          <polygon
            key={i}
            points={`50,50 ${x},${y} ${x2},${y2}`}
            fill="currentColor"
            stroke="currentColor"
            strokeWidth={0.6}
            strokeLinejoin="round"
          />
        );
      })}
      <rect
        x={14}
        y={14}
        width={72}
        height={72}
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
      />
    </g>
  );
}

function Dial({ hand, dot, rim }: { hand: number; dot: number; rim: number }) {
  const rad = (deg: number) => ((deg - 90) * Math.PI) / 180;
  const a = rad(hand * 45);
  const tip = [50 + 25 * Math.cos(a), 50 + 25 * Math.sin(a)];
  const d = rad(45 + dot * 90);
  return (
    <g stroke="currentColor" fill="none">
      {rim === 0 && <circle cx={50} cy={50} r={36} strokeWidth={STROKE} />}
      {rim === 1 && <circle cx={50} cy={50} r={36} strokeWidth={STROKE} strokeDasharray="7 5" />}
      {rim === 2 && (
        <>
          <circle cx={50} cy={50} r={37} strokeWidth={2} />
          <circle cx={50} cy={50} r={32} strokeWidth={2} />
        </>
      )}
      <line x1={50} y1={50} x2={tip[0]} y2={tip[1]} strokeWidth={4} strokeLinecap="round" />
      <polygon
        points={polygon(3, 50 + 27 * Math.cos(a), 50 + 27 * Math.sin(a), 6, hand * 45 - 90)}
        fill="currentColor"
        strokeWidth={1}
      />
      <circle cx={50} cy={50} r={3.5} fill="currentColor" />
      <circle
        cx={50 + 45 * Math.cos(d)}
        cy={50 + 45 * Math.sin(d)}
        r={5}
        fill="currentColor"
        stroke="none"
      />
    </g>
  );
}
