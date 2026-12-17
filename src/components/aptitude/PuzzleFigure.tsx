import { useEffect, useId, useRef } from "react";
import { LINE_SEGMENTS, PATH_EDGES, SHAPES, type Cell, type ShapesCell } from "@/lib/reasoningTest";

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

function polygonPoints(
  n: number,
  cx: number,
  cy: number,
  r: number,
  startDeg: number,
): [number, number][] {
  return Array.from({ length: n }, (_, i) => {
    const a = ((startDeg + (360 / n) * i) * Math.PI) / 180;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  });
}

function polygon(n: number, cx: number, cy: number, r: number, startDeg: number) {
  return polygonPoints(n, cx, cy, r, startDeg)
    .map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`)
    .join(" ");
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

/** Draws a puzzle cell directly onto a 100×100 logical canvas so no SVG geometry sits in the DOM. */
function drawCellToCanvas(ctx: CanvasRenderingContext2D, cell: Cell, color: string) {
  // Faint diagonal micro-grain makes automated vector/OCR extraction harder without hurting readability.
  ctx.save();
  ctx.strokeStyle = color;
  ctx.globalAlpha = 0.045;
  ctx.lineWidth = 0.6;
  for (let d = -100; d <= 200; d += 11) {
    ctx.beginPath();
    ctx.moveTo(d, 0);
    ctx.lineTo(d + 100, 100);
    ctx.stroke();
  }
  ctx.restore();

  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";

  const drawPoly = (pts: [number, number][]) => {
    ctx.beginPath();
    pts.forEach(([px, py], idx) => (idx === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
    ctx.closePath();
  };

  const makeHatchPattern = () => {
    const pCanvas = document.createElement("canvas");
    pCanvas.width = 8;
    pCanvas.height = 8;
    const pCtx = pCanvas.getContext("2d");
    if (!pCtx) return null;
    pCtx.strokeStyle = color;
    pCtx.lineWidth = 2.2;
    pCtx.beginPath();
    pCtx.moveTo(-2, 8);
    pCtx.lineTo(8, -2);
    pCtx.moveTo(0, 10);
    pCtx.lineTo(10, 0);
    pCtx.stroke();
    return ctx.createPattern(pCanvas, "repeat");
  };

  if (cell.kind === "shapes") {
    const hatchPattern = cell.fill === 3 ? makeHatchPattern() : null;
    const r = RADII[cell.size] * cell.scale;
    for (const [x, y] of LAYOUTS[cell.count - 1]) {
      ctx.save();
      ctx.beginPath();
      switch (SHAPES[cell.shape]) {
        case "circle":
          ctx.arc(x, y, r, 0, Math.PI * 2);
          break;
        case "square":
          ctx.rect(x - r * 0.88, y - r * 0.88, r * 1.76, r * 1.76);
          break;
        case "triangle":
          drawPoly(polygonPoints(3, x, y + r * 0.15, r * 1.2, -90));
          break;
        case "diamond":
          drawPoly(polygonPoints(4, x, y, r * 1.2, -90));
          break;
        case "pentagon":
          drawPoly(polygonPoints(5, x, y + r * 0.05, r * 1.1, -90));
          break;
        case "hexagon":
          drawPoly(polygonPoints(6, x, y, r * 1.08, 0));
          break;
      }
      if (cell.fill === 1) {
        ctx.save();
        ctx.globalAlpha = 0.35;
        ctx.fillStyle = color;
        ctx.fill();
        ctx.restore();
      } else if (cell.fill === 2) {
        ctx.fillStyle = color;
        ctx.fill();
      } else if (cell.fill === 3 && hatchPattern) {
        ctx.fillStyle = hatchPattern;
        ctx.fill();
      }
      ctx.lineWidth = STROKE;
      ctx.strokeStyle = color;
      ctx.stroke();
      ctx.restore();
    }
    return;
  }

  if (cell.kind === "dial") {
    const rad = (deg: number) => ((deg - 90) * Math.PI) / 180;
    const a = rad(cell.hand * 45);
    const tipX = 50 + 25 * Math.cos(a);
    const tipY = 50 + 25 * Math.sin(a);
    const d = rad(45 + cell.dot * 90);
    ctx.save();
    if (cell.rim === 0) {
      ctx.lineWidth = STROKE;
      ctx.beginPath();
      ctx.arc(50, 50, 36, 0, Math.PI * 2);
      ctx.stroke();
    } else if (cell.rim === 1) {
      ctx.lineWidth = STROKE;
      ctx.setLineDash([7, 5]);
      ctx.beginPath();
      ctx.arc(50, 50, 36, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    } else {
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(50, 50, 37, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(50, 50, 32, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(50, 50);
    ctx.lineTo(tipX, tipY);
    ctx.stroke();
    drawPoly(
      polygonPoints(3, 50 + 27 * Math.cos(a), 50 + 27 * Math.sin(a), 6, cell.hand * 45 - 90),
    );
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(50, 50, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(50 + 45 * Math.cos(d), 50 + 45 * Math.sin(d), 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  if (cell.kind === "tiles") {
    ctx.save();
    TILE_POINTS.forEach(([x, y], i) => {
      if (!(cell.black & (1 << i))) return;
      const [x2, y2] = TILE_POINTS[(i + 1) % 8];
      drawPoly([
        [50, 50],
        [x, y],
        [x2, y2],
      ]);
      ctx.fill();
      ctx.lineWidth = 0.6;
      ctx.stroke();
    });
    ctx.lineWidth = 2;
    ctx.strokeRect(14, 14, 72, 72);
    ctx.restore();
    return;
  }

  if (cell.kind === "stripes") {
    const gap = 14;
    const width = [2.5, 5, 9][cell.weight];
    const angle = ([0, 90, -45][cell.dir] * Math.PI) / 180;
    ctx.save();
    ctx.translate(50, 50);
    ctx.rotate(angle);
    ctx.translate(-50, -50);
    ctx.lineWidth = width;
    ctx.lineCap = "butt";
    for (let i = 0; i < cell.count; i++) {
      const y = 50 + (i - (cell.count - 1) / 2) * gap;
      ctx.beginPath();
      ctx.moveTo(24, y);
      ctx.lineTo(76, y);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  if (cell.kind === "arrows") {
    const gap = 15;
    ctx.save();
    ctx.translate(50, 50);
    ctx.rotate((cell.dir * 45 * Math.PI) / 180);
    ctx.translate(-50, -50);
    for (let i = 0; i < cell.count; i++) {
      const x = 50 + (i - (cell.count - 1) / 2) * gap;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x, 76);
      ctx.lineTo(x, 28);
      ctx.stroke();
      drawPoly([
        [x, 20],
        [x - 6, 31],
        [x + 6, 31],
      ]);
      ctx.fill();
      ctx.lineWidth = 1;
      ctx.stroke();
      if (cell.heads === 1) {
        drawPoly([
          [x, 30],
          [x - 6, 41],
          [x + 6, 41],
        ]);
        ctx.fill();
        ctx.stroke();
      }
      if (cell.heads === 2) {
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(x - 6, 78);
        ctx.lineTo(x + 6, 78);
        ctx.stroke();
      }
    }
    ctx.restore();
    return;
  }

  if (cell.kind === "bars") {
    ctx.save();
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(18, 82);
    ctx.lineTo(82, 82);
    ctx.stroke();
    cell.heights.forEach((h, i) => {
      ctx.fillRect(26 + i * 18, 82 - h * 12, 12, h * 12);
    });
    ctx.restore();
    return;
  }

  if (cell.kind === "frames") {
    const half = [9, 15, 21][cell.size];
    ctx.save();
    if (cell.rim === 0) {
      ctx.lineWidth = 2;
      ctx.strokeRect(16, 16, 68, 68);
    } else if (cell.rim === 1) {
      ctx.lineWidth = 7;
      ctx.strokeRect(18, 18, 64, 64);
    } else {
      ctx.lineWidth = 2;
      ctx.strokeRect(14, 14, 72, 72);
      ctx.strokeRect(20, 20, 60, 60);
    }
    if (cell.fill === 1) {
      ctx.save();
      ctx.globalAlpha = 0.35;
      ctx.fillRect(50 - half, 50 - half, half * 2, half * 2);
      ctx.restore();
    } else if (cell.fill === 2) {
      ctx.fillRect(50 - half, 50 - half, half * 2, half * 2);
    }
    ctx.lineWidth = 2.5;
    ctx.strokeRect(50 - half, 50 - half, half * 2, half * 2);
    ctx.restore();
    return;
  }

  const drawGridDots = (coords: number[]) => {
    ctx.save();
    ctx.globalAlpha = 0.25;
    for (const x of coords) {
      for (const y of coords) {
        ctx.beginPath();
        ctx.arc(x, y, 1.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  };

  if (cell.kind === "paths") {
    drawGridDots([20, 50, 80]);
    ctx.lineWidth = 4;
    PATH_EDGES.forEach(([[r1, c1], [r2, c2]], i) => {
      if (!(cell.edges & (1 << i))) return;
      ctx.beginPath();
      ctx.moveTo(20 + 30 * c1, 20 + 30 * r1);
      ctx.lineTo(20 + 30 * c2, 20 + 30 * r2);
      ctx.stroke();
    });
    return;
  }

  if (cell.kind === "dots") {
    drawGridDots([25, 50, 75]);
    for (let i = 0; i < 9; i++) {
      if (!(cell.dots & (1 << i))) continue;
      ctx.fillRect(25 * (1 + (i % 3)) - 9, 25 * (1 + Math.floor(i / 3)) - 9, 18, 18);
    }
    return;
  }

  if (cell.kind === "lines") {
    drawGridDots([20, 50, 80]);
    ctx.lineWidth = 4;
    LINE_SEGMENTS.forEach(([x1, y1, x2, y2], i) => {
      if (!(cell.segments & (1 << i))) return;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    });
  }
}

function ProtectedCanvasFigure({ cell, className }: { cell: Cell; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const render = () => {
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 3);
      const size = Math.round(160 * dpr);
      if (canvas.width !== size || canvas.height !== size) {
        canvas.width = size;
        canvas.height = size;
      }
      ctx.setTransform(size / 100, 0, 0, size / 100, 0, 0);
      ctx.clearRect(0, 0, 100, 100);
      const color = window.getComputedStyle(canvas).color || "#111111";
      drawCellToCanvas(ctx, cell, color);
    };
    render();
    // Re-render if light/dark theme class changes while a test is open.
    const observer = new MutationObserver(render);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, [cell]);

  return (
    <canvas
      ref={ref}
      aria-hidden
      onContextMenu={(e) => e.preventDefault()}
      className={`${className ?? ""} pointer-events-none select-none`}
    />
  );
}

/** One picture of a puzzle. Drawn in currentColor, so it follows the text colour and dark mode. */
export function PuzzleFigure({
  cell,
  className,
  protectedCanvas = false,
}: {
  cell: Cell;
  className?: string;
  /** When true, draws on `<canvas>` instead of DOM `<svg>` to block DOM-reading AI extensions. */
  protectedCanvas?: boolean;
}) {
  const hatch = `hatch-${useId().replace(/[^a-zA-Z0-9-]/g, "")}`;
  if (protectedCanvas) {
    return <ProtectedCanvasFigure cell={cell} className={className} />;
  }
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
      {cell.kind === "stripes" && (
        <Stripes count={cell.count} dir={cell.dir} weight={cell.weight} />
      )}
      {cell.kind === "arrows" && <Arrows dir={cell.dir} heads={cell.heads} count={cell.count} />}
      {cell.kind === "bars" && <Bars heights={cell.heights} />}
      {cell.kind === "frames" && <Frame rim={cell.rim} fill={cell.fill} size={cell.size} />}
      {cell.kind === "paths" && (
        <>
          {[20, 50, 80].flatMap((x) =>
            [20, 50, 80].map((y) => (
              <circle key={`${x}-${y}`} cx={x} cy={y} r={1.6} fill="currentColor" opacity={0.25} />
            )),
          )}
          {PATH_EDGES.map(([[r1, c1], [r2, c2]], i) =>
            cell.edges & (1 << i) ? (
              <line
                key={i}
                x1={20 + 30 * c1}
                y1={20 + 30 * r1}
                x2={20 + 30 * c2}
                y2={20 + 30 * r2}
                stroke="currentColor"
                strokeWidth={4}
                strokeLinecap="round"
              />
            ) : null,
          )}
        </>
      )}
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

/** One to four parallel stripes across, up and down or slanting, thin to thick. */
function Stripes({ count, dir, weight }: { count: number; dir: number; weight: number }) {
  const gap = 14;
  const width = [2.5, 5, 9][weight];
  const angle = [0, 90, -45][dir];
  return (
    <g transform={`rotate(${angle} 50 50)`}>
      {Array.from({ length: count }, (_, i) => {
        const y = 50 + (i - (count - 1) / 2) * gap;
        return (
          <line
            key={i}
            x1={24}
            y1={y}
            x2={76}
            y2={y}
            stroke="currentColor"
            strokeWidth={width}
            strokeLinecap="butt"
          />
        );
      })}
    </g>
  );
}

/** One to three parallel arrows; one head, a double head, or a head and a bar at the tail. */
function Arrows({ dir, heads, count }: { dir: number; heads: number; count: number }) {
  const gap = 15;
  return (
    <g
      transform={`rotate(${dir * 45} 50 50)`}
      stroke="currentColor"
      strokeWidth={3}
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="currentColor"
    >
      {Array.from({ length: count }, (_, i) => {
        const x = 50 + (i - (count - 1) / 2) * gap;
        return (
          <g key={i}>
            <line x1={x} y1={76} x2={x} y2={28} />
            <polygon points={`${x},20 ${x - 6},31 ${x + 6},31`} strokeWidth={1} />
            {heads === 1 && <polygon points={`${x},30 ${x - 6},41 ${x + 6},41`} strokeWidth={1} />}
            {heads === 2 && <line x1={x - 6} y1={78} x2={x + 6} y2={78} />}
          </g>
        );
      })}
    </g>
  );
}

/** Three bars on a base line, each one to five high. */
function Bars({ heights }: { heights: number[] }) {
  return (
    <g fill="currentColor">
      <line x1={18} y1={82} x2={82} y2={82} stroke="currentColor" strokeWidth={2} />
      {heights.map((h, i) => (
        <rect key={i} x={26 + i * 18} y={82 - h * 12} width={12} height={h * 12} />
      ))}
    </g>
  );
}

/** A square in a frame: the frame thin, thick or double, the square white, grey or black and small to large. */
function Frame({ rim, fill, size }: { rim: number; fill: number; size: number }) {
  const half = [9, 15, 21][size];
  return (
    <g stroke="currentColor" fill="none">
      {rim === 0 && <rect x={16} y={16} width={68} height={68} strokeWidth={2} />}
      {rim === 1 && <rect x={18} y={18} width={64} height={64} strokeWidth={7} />}
      {rim === 2 && (
        <>
          <rect x={14} y={14} width={72} height={72} strokeWidth={2} />
          <rect x={20} y={20} width={60} height={60} strokeWidth={2} />
        </>
      )}
      <rect
        x={50 - half}
        y={50 - half}
        width={half * 2}
        height={half * 2}
        strokeWidth={2.5}
        fill={fill === 0 ? "none" : "currentColor"}
        fillOpacity={fill === 1 ? 0.35 : 1}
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
