/**
 * Picture puzzles for the matrix reasoning test (/aptitude/matrix-reasoning).
 *
 * Each puzzle is a 3×3 grid whose last picture is missing. Every attribute of
 * the pictures follows a rule along the rows, and the solver picks the missing
 * picture from six. Puzzles are made here from those rules, with a seeded
 * random generator, so every test is new and none is copied from a real test.
 */

export type Rng = () => number;

/** A small seeded random generator (mulberry32): the same seed gives the same test. */
export function makeRng(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const int = (rng: Rng, n: number) => Math.floor(rng() * n);
const pick = <T>(rng: Rng, xs: readonly T[]): T => xs[int(rng, xs.length)];
const range = (n: number) => Array.from({ length: n }, (_, i) => i);

function shuffle<T>(rng: Rng, xs: readonly T[]): T[] {
  const out = [...xs];
  for (let i = out.length - 1; i > 0; i--) {
    const j = int(rng, i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/* ---------- Pictures ---------- */

export const SHAPES = ["circle", "square", "triangle", "diamond", "pentagon", "hexagon"] as const;
export const FILLS = ["white", "grey", "black", "striped"] as const;
export const SIZES = ["small", "medium", "large"] as const;
export const RIMS = ["solid", "dashed", "double"] as const;

/** One to four equal shapes. `scale` is the same for the whole puzzle. */
export type ShapesCell = {
  kind: "shapes";
  shape: number;
  count: number;
  fill: number;
  size: number;
  scale: number;
};
/** A dial: a hand pointing at hand × 45° (0 is up, clockwise), a dot in one of four corners (0 top right, clockwise) and a rim. */
export type DialCell = { kind: "dial"; hand: number; dot: number; rim: number };
/** Lines on a square, as a bitmask of LINE_SEGMENTS. */
export type LinesCell = { kind: "lines"; segments: number };
/**
 * A square cut by its diagonals and its middle lines into eight triangles,
 * each black or white; `black` is a bitmask. Triangle 0 runs from the middle
 * of the top edge to the top right corner, and the rest follow clockwise.
 */
export type TilesCell = { kind: "tiles"; black: number };
/** Small squares in a 3 × 3 grid; `dots` is a bitmask, bit row × 3 + column. */
export type DotsCell = { kind: "dots"; dots: number };
/** One to four parallel stripes: `dir` 0 across, 1 up and down, 2 slanting; `weight` thin, medium or thick. */
export type StripesCell = { kind: "stripes"; count: number; dir: number; weight: number };
/** One to three parallel arrows pointing at dir × 45° (0 is up, clockwise); `heads` as ARROW_HEADS. */
export type ArrowsCell = { kind: "arrows"; dir: number; heads: number; count: number };
/** A bar chart of three bars, each one to five high. */
export type BarsCell = { kind: "bars"; heights: number[] };
/** A square inside a frame: the frame thin, thick or double, the square white, grey or black and small, medium or large. */
export type FramesCell = { kind: "frames"; rim: number; fill: number; size: number };
/** Lines between the points of a 3 × 3 grid; `edges` is a bitmask of PATH_EDGES. */
export type PathsCell = { kind: "paths"; edges: number };
export type Cell =
  | ShapesCell
  | DialCell
  | LinesCell
  | TilesCell
  | DotsCell
  | StripesCell
  | ArrowsCell
  | BarsCell
  | FramesCell
  | PathsCell;

export const STRIPE_DIRS = ["horizontal", "vertical", "slanting"] as const;
export const STRIPE_WEIGHTS = ["thin", "medium", "thick"] as const;
// Every kind points one way only: an arrow with heads at both ends would look the same turned half round.
export const ARROW_HEADS = ["one head", "a double head", "a bar at the tail"] as const;
export const FRAME_RIMS = ["thin", "thick", "double"] as const;
export const FRAME_FILLS = ["white", "grey", "black"] as const;

/**
 * The lines a path picture can have, between points of a 3 × 3 grid (row,
 * column): six across, then six up and down.
 */
export const PATH_EDGES: [[number, number], [number, number]][] = [
  ...range(3).flatMap((r) =>
    range(2).map((c): [[number, number], [number, number]] => [
      [r, c],
      [r, c + 1],
    ]),
  ),
  ...range(2).flatMap((r) =>
    range(3).map((c): [[number, number], [number, number]] => [
      [r, c],
      [r + 1, c],
    ]),
  ),
];

/** The lines a lines picture is made of, in a 100 × 100 box. */
export const LINE_SEGMENTS: [number, number, number, number][] = [
  [20, 20, 80, 20], // top
  [20, 80, 80, 80], // bottom
  [20, 20, 20, 80], // left
  [80, 20, 80, 80], // right
  [20, 20, 80, 80], // diagonal down
  [80, 20, 20, 80], // diagonal up
  [20, 50, 80, 50], // across the middle
  [50, 20, 50, 80], // down the middle
];

const NUMBER_WORDS = ["one", "two", "three", "four"];
const DIRECTIONS = [
  "up",
  "up and right",
  "right",
  "down and right",
  "down",
  "down and left",
  "left",
  "up and left",
];
const CORNERS = ["top right", "bottom right", "bottom left", "top left"];
const LINE_NAMES = [
  "the top edge",
  "the bottom edge",
  "the left edge",
  "the right edge",
  "the diagonal from top left",
  "the diagonal from top right",
  "the line across the middle",
  "the line down the middle",
];

/** A picture in words, such as "two large black triangles". */
export function describeCell(c: Cell): string {
  switch (c.kind) {
    case "shapes": {
      const shape = SHAPES[c.shape] + (c.count > 1 ? "s" : "");
      return `${NUMBER_WORDS[c.count - 1]} ${SIZES[c.size]} ${FILLS[c.fill]} ${shape}`;
    }
    case "dial":
      return `a hand pointing ${DIRECTIONS[c.hand]}, the dot at the ${CORNERS[c.dot]} and a ${RIMS[c.rim]} rim`;
    case "lines": {
      const names = LINE_NAMES.filter((_, i) => c.segments & (1 << i));
      return names.length === 1 ? `only ${names[0]}` : list(names);
    }
    case "tiles": {
      if (c.black === 0) return "all white";
      if (c.black === 255) return "all black";
      // By edge: each edge has two triangles, one for each half.
      const names = TILE_EDGES.flatMap(([edge, [i, j], [hi, hj]]) => {
        const [a, b] = [c.black & (1 << i), c.black & (1 << j)];
        return a && b ? [edge] : a ? [`${edge} (${hi} half)`] : b ? [`${edge} (${hj} half)`] : [];
      });
      return `black at the ${names.length === 1 ? names[0] : list(names)}`;
    }
    case "dots": {
      const names = DOT_NAMES.filter((_, i) => c.dots & (1 << i));
      const n = names.length;
      return `${n === 1 ? "a square" : `${COUNT_WORDS[n]} squares`}: ${n === 1 ? names[0] : list(names)}`;
    }
    case "stripes":
      return `${COUNT_WORDS[c.count]} ${STRIPE_WEIGHTS[c.weight]} ${STRIPE_DIRS[c.dir]} stripe${c.count > 1 ? "s" : ""}`;
    case "arrows":
      return `${COUNT_WORDS[c.count]} arrow${c.count > 1 ? "s" : ""} pointing ${DIRECTIONS[c.dir]}, with ${ARROW_HEADS[c.heads]}`;
    case "bars":
      return `bars ${list(c.heights.map(String))} high`;
    case "frames":
      return `a ${FRAME_RIMS[c.rim]} frame round a ${SIZES[c.size]} ${FRAME_FILLS[c.fill]} square`;
    case "paths": {
      const names = PATH_EDGES.filter((_, i) => c.edges & (1 << i)).map(
        ([[r1, c1], [r2, c2]]) => `${DOT_NAMES[r1 * 3 + c1]} to ${DOT_NAMES[r2 * 3 + c2]}`,
      );
      return names.length === 1 ? `a line from ${names[0]}` : `lines from ${list(names)}`;
    }
  }
}

/** The tile's edges, the triangles along each, and which half of the edge each one covers. */
const TILE_EDGES: [string, [number, number], [string, string]][] = [
  ["top", [7, 0], ["left", "right"]],
  ["right", [1, 2], ["top", "bottom"]],
  ["bottom", [4, 3], ["left", "right"]],
  ["left", [6, 5], ["top", "bottom"]],
];
const COUNT_WORDS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"];
const DOT_NAMES = [
  "top left",
  "top",
  "top right",
  "left",
  "centre",
  "right",
  "bottom left",
  "bottom",
  "bottom right",
];

export function cellKey(c: Cell): string {
  switch (c.kind) {
    case "shapes":
      return `s${c.shape}.${c.count}.${c.fill}.${c.size}`;
    case "dial":
      return `d${c.hand}.${c.dot}.${c.rim}`;
    case "lines":
      return `l${c.segments}`;
    case "tiles":
      return `t${c.black}`;
    case "dots":
      return `p${c.dots}`;
    case "stripes":
      return `r${c.count}.${c.dir}.${c.weight}`;
    case "arrows":
      return `a${c.dir}.${c.heads}.${c.count}`;
    case "bars":
      return `b${c.heights.join(".")}`;
    case "frames":
      return `f${c.rim}.${c.fill}.${c.size}`;
    case "paths":
      return `e${c.edges}`;
  }
}

export type Level = 1 | 2 | 3 | 4 | 5;
export const LEVELS: Level[] = [1, 2, 3, 4, 5];
export const LEVEL_NAMES: Record<Level, string> = {
  1: "Warm-up",
  2: "Basic",
  3: "Hard",
  4: "Harder",
  5: "Expert",
};

export type Puzzle = {
  level: Level;
  /** The nine pictures, row by row; the last one is the answer. */
  cells: Cell[];
  /** Six choices, one of them the answer. */
  options: Cell[];
  answer: number;
  /** The rules, in words, for the review after the test. */
  rules: string[];
};

/* ---------- Rules for one attribute ---------- */

/** An attribute's value in each of the nine places, and the rule in words (null when it never changes). */
type Grid = { values: number[]; text: string | null };

const at = (f: (row: number, col: number) => number) =>
  range(9).map((i) => f(Math.floor(i / 3), i % 3));

function constant(rng: Rng, n: number): Grid {
  const v = int(rng, n);
  return { values: at(() => v), text: null };
}

/** Each row keeps one value; the rows differ. */
function perRow(rng: Rng, n: number, text: string): Grid {
  const vals = shuffle(rng, range(n)).slice(0, 3);
  return { values: at((r) => vals[r]), text };
}

/** Each row has the same three values, in a different order. */
function threeOfEach(rng: Rng, n: number, describe: (vals: number[]) => string): Grid {
  const vals = shuffle(rng, range(n)).slice(0, 3);
  const shift = pick(rng, [1, 2]);
  return {
    values: at((r, c) => vals[(c + shift * r) % 3]),
    text: describe([...vals].sort((a, b) => a - b)),
  };
}

/** The value moves by `step` at each picture; starts differ from row to row. Wraps round if `cyclic`. */
function steps(rng: Rng, n: number, step: number, cyclic: boolean, text: string): Grid {
  const starts = range(3).map(() => {
    if (cyclic) return int(rng, n);
    const lo = Math.max(0, -2 * step);
    const hi = Math.min(n - 1, n - 1 - 2 * step);
    return lo + int(rng, hi - lo + 1);
  });
  return {
    values: at((r, c) => {
      const v = starts[r] + step * c;
      return cyclic ? ((v % n) + n) % n : v;
    }),
    text,
  };
}

/** Each column keeps one value; the columns differ. */
function perColumn(rng: Rng, n: number, text: string): Grid {
  const vals = shuffle(rng, range(n)).slice(0, 3);
  return { values: at((_, c) => vals[c]), text };
}

/** Like `steps`, but down the columns: the value moves by `step` from row to row. */
function columnSteps(rng: Rng, n: number, step: number, cyclic: boolean, text: string): Grid {
  const g = steps(rng, n, step, cyclic, text);
  return { values: at((r, c) => g.values[c * 3 + r]), text };
}

/** The number of shapes: the third picture in a row has as many as the first two together. */
function countSum(rng: Rng): Grid {
  // Stored as 0–3 for one to four shapes. The rows add up to two, three and
  // four in some order, so the last picture can't be told from the others.
  const bySum = [
    [[1, 1]],
    [
      [1, 2],
      [2, 1],
    ],
    [
      [1, 3],
      [3, 1],
      [2, 2],
    ],
  ];
  const rows = shuffle(rng, bySum).map((pairs) => pick(rng, pairs));
  return {
    values: at((r, c) => (c < 2 ? rows[r][c] : rows[r][0] + rows[r][1]) - 1),
    text: "The third picture in a row has as many shapes as the first two together.",
  };
}

/**
 * What the missing value could be, by every simple rule a solver might see in
 * the eight pictures shown: along the rows or down the columns, the same value,
 * the same three values in a new order, a steady step, or (for counts) a sum or
 * a difference. A fair puzzle gives one answer only.
 */
function predictions(
  values: number[],
  o: { n: number; ordered: boolean; cyclic: boolean; arithmetic: boolean },
): Set<number> {
  const out = new Set<number>();
  const add = (v: number) => {
    if (o.cyclic) out.add(((v % o.n) + o.n) % o.n);
    else if (v >= 0 && v < o.n) out.add(v);
  };
  for (const across of [true, false]) {
    // Line i, place j: a row when `across`, else a column.
    const L = (i: number, j: number) => (across ? values[i * 3 + j] : values[j * 3 + i]);
    const [a, b] = [L(2, 0), L(2, 1)];
    if ([0, 1].every((i) => L(i, 0) === L(i, 1) && L(i, 1) === L(i, 2)) && a === b) add(a);

    const s0 = [L(0, 0), L(0, 1), L(0, 2)];
    const s1 = [L(1, 0), L(1, 1), L(1, 2)];
    if (
      new Set(s0).size === 3 &&
      s1.every((v) => s0.includes(v)) &&
      new Set(s1).size === 3 &&
      a !== b &&
      s0.includes(a) &&
      s0.includes(b)
    )
      add(s0.find((v) => v !== a && v !== b)!);

    if (o.ordered) {
      const d = (x: number, y: number) => (o.cyclic ? (((y - x) % o.n) + o.n) % o.n : y - x);
      if ([0, 1].every((i) => d(L(i, 0), L(i, 1)) === d(L(i, 1), L(i, 2)))) add(b + d(a, b));
    }
    if (o.arithmetic) {
      // Values are stored from 0 for one.
      const fits = (f: (x: number, y: number) => number) =>
        [0, 1].every((i) => f(L(i, 0) + 1, L(i, 1) + 1) === L(i, 2) + 1);
      for (const f of [
        (x: number, y: number) => x + y,
        (x: number, y: number) => x - y,
        (x: number, y: number) => y - x,
      ])
        if (fits(f)) add(f(a + 1, b + 1) - 1);
    }
  }
  return out;
}

/** True when the grid's own rule, and no other simple rule, gives its last value. */
function fair(g: Grid, o: { n: number; ordered: boolean; cyclic: boolean; arithmetic: boolean }) {
  const p = predictions(g.values, o);
  return p.size === 1 && p.has(g.values[8]);
}

const list = (words: string[]) => `${words.slice(0, -1).join(", ")} and ${words[words.length - 1]}`;
const withArticle = (w: string) => `${/^[aeiou]/.test(w) ? "an" : "a"} ${w}`;

/* ---------- Shapes puzzles ---------- */

type ShapesAttr = "shape" | "count" | "fill" | "size";
const SHAPES_ATTRS: ShapesAttr[] = ["shape", "count", "fill", "size"];
const COUNTS = 4; // one to four shapes, stored as 0–3

function shapesGrid(rng: Rng, attr: ShapesAttr, vary: boolean): Grid {
  switch (attr) {
    case "shape":
      if (!vary) return constant(rng, SHAPES.length);
      return rng() < 0.6
        ? threeOfEach(
            rng,
            SHAPES.length,
            (v) => `Each row has ${list(v.map((i) => withArticle(SHAPES[i])))}.`,
          )
        : perRow(
            rng,
            SHAPES.length,
            "The shape stays the same along a row and changes from row to row.",
          );
    case "count": {
      if (!vary) return constant(rng, COUNTS);
      if (rng() < 0.55) {
        const step = pick(rng, [1, -1]);
        return steps(
          rng,
          COUNTS,
          step,
          false,
          `The number of shapes goes ${step > 0 ? "up" : "down"} by one from left to right.`,
        );
      }
      return threeOfEach(
        rng,
        COUNTS,
        (v) => `Each row has ${list(v.map((i) => String(i + 1)))} shapes.`,
      );
    }
    case "fill": {
      if (!vary) return constant(rng, FILLS.length);
      if (rng() < 0.4) {
        const step = pick(rng, [1, -1]);
        // Only white, grey and black have an order.
        const g = steps(rng, 3, step, false, "");
        g.text = `The fill gets ${step > 0 ? "darker" : "lighter"} from left to right: ${step > 0 ? "white, grey, black" : "black, grey, white"}.`;
        return g;
      }
      return threeOfEach(
        rng,
        FILLS.length,
        (v) => `Each row has ${list(v.map((i) => FILLS[i]))} shapes.`,
      );
    }
    case "size": {
      if (!vary) return constant(rng, SIZES.length);
      if (rng() < 0.5) {
        const step = pick(rng, [1, -1]);
        return steps(
          rng,
          SIZES.length,
          step,
          false,
          `The shapes get ${step > 0 ? "bigger" : "smaller"} from left to right.`,
        );
      }
      return threeOfEach(rng, SIZES.length, () => "Each row has small, medium and large shapes.");
    }
  }
}

/**
 * Expert puzzles: every attribute changes, and at least one follows a rule
 * down the columns or a sum, not the plain row rules of the easier levels.
 */
function expertShapesGrid(rng: Rng, attr: ShapesAttr): { grid: Grid; byRow: boolean } {
  const r = rng();
  const step = pick(rng, [1, -1]);
  switch (attr) {
    case "shape":
      return r < 0.5
        ? { grid: shapesGrid(rng, "shape", true), byRow: true }
        : {
            grid: perColumn(
              rng,
              SHAPES.length,
              "The shape stays the same down each column and changes from column to column.",
            ),
            byRow: false,
          };
    case "count":
      if (r < 0.5) return { grid: countSum(rng), byRow: false };
      if (r < 0.75)
        return {
          grid: columnSteps(
            rng,
            COUNTS,
            step,
            false,
            `Down each column, the number of shapes goes ${step > 0 ? "up" : "down"} by one from row to row.`,
          ),
          byRow: false,
        };
      return {
        grid: threeOfEach(
          rng,
          COUNTS,
          (v) => `Each row has ${list(v.map((i) => String(i + 1)))} shapes.`,
        ),
        byRow: true,
      };
    case "fill":
      if (r < 0.35)
        return {
          grid: columnSteps(
            rng,
            3,
            step,
            false,
            `Down each column, the fill gets ${step > 0 ? "darker" : "lighter"} from row to row: ${step > 0 ? "white, grey, black" : "black, grey, white"}.`,
          ),
          byRow: false,
        };
      if (r < 0.65)
        return {
          grid: perColumn(
            rng,
            FILLS.length,
            "The fill stays the same down each column and changes from column to column.",
          ),
          byRow: false,
        };
      return {
        grid: threeOfEach(
          rng,
          FILLS.length,
          (v) => `Each row has ${list(v.map((i) => FILLS[i]))} shapes.`,
        ),
        byRow: true,
      };
    case "size":
      return r < 0.5
        ? {
            grid: columnSteps(
              rng,
              SIZES.length,
              step,
              false,
              `Down each column, the shapes get ${step > 0 ? "bigger" : "smaller"} from row to row.`,
            ),
            byRow: false,
          }
        : {
            grid: threeOfEach(
              rng,
              SIZES.length,
              () => "Each row has small, medium and large shapes.",
            ),
            byRow: true,
          };
  }
}

function shapesFairness(attr: ShapesAttr, g: Grid) {
  switch (attr) {
    case "shape":
      return { n: SHAPES.length, ordered: false, cyclic: false, arithmetic: false };
    case "count":
      return { n: COUNTS, ordered: true, cyclic: false, arithmetic: true };
    case "fill": {
      // White, grey and black have an order; striped has none.
      const ordered = g.values.every((v) => v < 3);
      return { n: ordered ? 3 : FILLS.length, ordered, cyclic: false, arithmetic: false };
    }
    case "size":
      return { n: SIZES.length, ordered: true, cyclic: false, arithmetic: false };
  }
}

function shapesGrids(rng: Rng, level: Level, varying: Set<ShapesAttr>) {
  if (level < 5)
    return Object.fromEntries(
      SHAPES_ATTRS.map((a) => [a, shapesGrid(rng, a, varying.has(a))]),
    ) as Record<ShapesAttr, Grid>;
  for (;;) {
    let tricky = false;
    const grids = Object.fromEntries(
      SHAPES_ATTRS.map((a) => {
        const { grid, byRow } = expertShapesGrid(rng, a);
        if (!byRow) tricky = true;
        return [a, grid];
      }),
    ) as Record<ShapesAttr, Grid>;
    if (tricky && SHAPES_ATTRS.every((a) => fair(grids[a], shapesFairness(a, grids[a]))))
      return grids;
  }
}

/** Another value for an attribute, close enough to the right one to tempt. */
function shapesAlternative(rng: Rng, attr: ShapesAttr, right: number, seen: number[]): number {
  if (attr === "count" || attr === "size") {
    const n = attr === "count" ? COUNTS : SIZES.length;
    const near = [right - 1, right + 1].filter((v) => v >= 0 && v < n);
    return pick(rng, near);
  }
  const n = attr === "shape" ? SHAPES.length : FILLS.length;
  const inPuzzle = [...new Set(seen)].filter((v) => v !== right);
  if (inPuzzle.length > 0 && rng() < 0.8) return pick(rng, inPuzzle);
  return pick(
    rng,
    range(n).filter((v) => v !== right),
  );
}

function shapesPuzzle(rng: Rng, level: Level): Puzzle {
  const varying = new Set(shuffle(rng, SHAPES_ATTRS).slice(0, level));
  const grids = shapesGrids(rng, level, varying);

  const base = (i: number) => ({
    shape: grids.shape.values[i],
    count: grids.count.values[i],
    fill: grids.fill.values[i],
    size: grids.size.values[i],
  });
  // The changing attributes first, so the wrong choices differ where it matters.
  const mutated = [
    ...shuffle(
      rng,
      SHAPES_ATTRS.filter((a) => varying.has(a)),
    ),
    ...shuffle(
      rng,
      SHAPES_ATTRS.filter((a) => !varying.has(a)),
    ),
  ].slice(0, 3);
  const answer = base(8);
  const alternatives = mutated.map((a) => ({
    attr: a,
    value: shapesAlternative(rng, a, answer[a], grids[a].values),
  }));
  const raw = range(9).map(base);
  const { options, answerIndex } = balancedOptions(rng, (mask) => {
    const c = { ...answer };
    alternatives.forEach(({ attr, value }, bit) => {
      if (mask & (1 << bit)) c[attr] = value;
    });
    return c;
  });

  // Fewer shapes leave room to draw them bigger; the scale is the same for every picture.
  const maxCount = Math.max(...[...raw, ...options].map((c) => c.count)) + 1;
  const scale = maxCount === 1 ? 2 : maxCount === 2 ? 1.2 : 1;
  const cell = (c: ReturnType<typeof base>): ShapesCell => ({
    kind: "shapes",
    ...c,
    count: c.count + 1,
    scale,
  });

  return {
    level,
    cells: raw.map(cell),
    options: options.map(cell),
    answer: answerIndex,
    rules: [
      ...SHAPES_ATTRS.map((a) => grids[a].text).filter((t): t is string => t !== null),
      ...(SHAPES_ATTRS.some((a) => grids[a].text === null)
        ? ["Everything else stays the same."]
        : []),
    ],
  };
}

/* ---------- Dial puzzles ---------- */

type DialAttr = "hand" | "dot" | "rim";

function turnText(step: number) {
  const deg = Math.abs(step) * 45;
  const way = step > 0 ? "clockwise" : "anticlockwise";
  const words: Record<number, string> = {
    45: "an eighth of a turn",
    90: "a quarter turn",
    135: "three eighths of a turn",
  };
  return `${words[deg]} (${deg}°) ${way}`;
}

/** Expert dials: the hand and the dot follow their rules in different directions, one of them down the columns. */
function expertDialGrids(rng: Rng): { hand: Grid; dot: Grid; rim: Grid } {
  const cyclicFair = (n: number) => ({ n, ordered: true, cyclic: true, arithmetic: false });
  for (;;) {
    const handStep = pick(rng, [1, 2, 3, -1, -2, -3]);
    const dotStep = pick(rng, [1, -1]);
    const dotText = (where: string) =>
      `${where}, the dot moves one corner ${dotStep > 0 ? "clockwise" : "anticlockwise"} at each picture.`;
    const handByRow = rng() < 0.5;
    const hand = handByRow
      ? steps(rng, 8, handStep, true, `The hand turns ${turnText(handStep)} at each picture.`)
      : columnSteps(
          rng,
          8,
          handStep,
          true,
          `Down each column, the hand turns ${turnText(handStep)} from row to row.`,
        );
    const dot = handByRow
      ? columnSteps(rng, 4, dotStep, true, dotText("Down each column"))
      : steps(rng, 4, dotStep, true, dotText("Along each row"));
    const rim =
      rng() < 0.5
        ? threeOfEach(rng, RIMS.length, () => "Each row has a solid, a dashed and a double rim.")
        : perColumn(
            rng,
            RIMS.length,
            "The rim stays the same down each column and changes from column to column.",
          );
    if (
      fair(hand, cyclicFair(8)) &&
      fair(dot, cyclicFair(4)) &&
      fair(rim, { n: RIMS.length, ordered: false, cyclic: false, arithmetic: false })
    )
      return { hand, dot, rim };
  }
}

function dialGrids(rng: Rng, level: Level): { hand: Grid; dot: Grid; rim: Grid } {
  const handStep =
    level >= 4
      ? pick(rng, [3, -3])
      : level === 1
        ? pick(rng, [1, 2, -1])
        : pick(rng, [1, 2, -1, -2]);
  const hand = steps(
    rng,
    8,
    handStep,
    true,
    `The hand turns ${turnText(handStep)} at each picture.`,
  );

  const others: DialAttr[] =
    level === 1 ? [] : level === 2 ? [pick(rng, ["dot", "rim"] as DialAttr[])] : ["dot", "rim"];
  let dot: Grid;
  if (!others.includes("dot")) dot = constant(rng, 4);
  else if (level >= 4 || rng() < 0.5) {
    dot = threeOfEach(
      rng,
      4,
      () => "Each row has the dot in three different corners, each corner once.",
    );
  } else {
    const step = pick(rng, [1, -1]);
    dot = steps(
      rng,
      4,
      step,
      true,
      `The dot moves one corner ${step > 0 ? "clockwise" : "anticlockwise"} at each picture.`,
    );
  }
  const rim = others.includes("rim")
    ? rng() < 0.6
      ? threeOfEach(rng, RIMS.length, () => "Each row has a solid, a dashed and a double rim.")
      : perRow(rng, RIMS.length, "The rim stays the same along a row and changes from row to row.")
    : constant(rng, RIMS.length);
  return { hand, dot, rim };
}

function dialPuzzle(rng: Rng, level: Level): Puzzle {
  const { hand, dot, rim } = level === 5 ? expertDialGrids(rng) : dialGrids(rng, level);
  const cells: DialCell[] = range(9).map((i) => ({
    kind: "dial",
    hand: hand.values[i],
    dot: dot.values[i],
    rim: rim.values[i],
  }));
  const answer = cells[8];
  const handAlt = (answer.hand + pick(rng, [1, -1, 2, -2, 4]) + 8) % 8;
  const dotAlt = (answer.dot + pick(rng, [1, 3, 2])) % 4;
  const rimAlt = pick(
    rng,
    range(RIMS.length).filter((v) => v !== answer.rim),
  );
  const { options, answerIndex } = balancedOptions(rng, (mask) => ({
    ...answer,
    hand: mask & 1 ? handAlt : answer.hand,
    dot: mask & 2 ? dotAlt : answer.dot,
    rim: mask & 4 ? rimAlt : answer.rim,
  }));
  return {
    level,
    cells,
    options,
    answer: answerIndex,
    rules: [
      hand.text,
      dot.text,
      rim.text,
      dot.text === null || rim.text === null ? "Everything else stays the same." : null,
    ].filter((t): t is string => t !== null),
  };
}

/* ---------- Lines puzzles ---------- */

type LineOp = "or" | "xor" | "and" | "aNotB" | "bNotA";
const OPS: Record<LineOp, (a: number, b: number) => number> = {
  or: (a, b) => a | b,
  xor: (a, b) => a ^ b,
  and: (a, b) => a & b,
  aNotB: (a, b) => a & ~b,
  bNotA: (a, b) => b & ~a,
};
const OP_TEXT: Record<LineOp, string> = {
  or: "The third picture in a row has every line of the first two.",
  xor: "The third picture in a row has the lines that are in only one of the first two; lines in both disappear.",
  and: "The third picture in a row has only the lines that are in both of the first two.",
  aNotB: "The third picture in a row is the first with the second one's lines taken away.",
  bNotA: "The third picture in a row is the second with the first one's lines taken away.",
};
const ALL_LINES = (1 << LINE_SEGMENTS.length) - 1;
const bits = (m: number) => range(LINE_SEGMENTS.length).filter((b) => m & (1 << b));

function randomLines(rng: Rng) {
  return shuffle(rng, range(LINE_SEGMENTS.length))
    .slice(0, 2 + int(rng, 3))
    .reduce((m, b) => m | (1 << b), 0);
}

/* Where each line goes when the picture turns or flips. */
const QUARTER_TURN = [3, 2, 0, 1, 5, 4, 7, 6]; // clockwise: top → right, left → top, …
const MIRROR_SIDEWAYS = [0, 1, 3, 2, 5, 4, 6, 7];
const MIRROR_UPSIDE_DOWN = [1, 0, 2, 3, 5, 4, 6, 7];
const mapLines = (map: number[]) => (m: number) =>
  bits(m).reduce((out, b) => out | (1 << map[b]), 0);
const turn = mapLines(QUARTER_TURN);
const TRANSFORMS: ((m: number) => number)[] = [
  (m) => m,
  turn,
  (m) => turn(turn(m)),
  (m) => turn(turn(turn(m))),
  mapLines(MIRROR_SIDEWAYS),
  mapLines(MIRROR_UPSIDE_DOWN),
];
/** Ways to make a third picture from the first two that a solver might try. */
const LINE_RULES: ((a: number, b: number) => number)[] = TRANSFORMS.flatMap((t) => [
  ...Object.values(OPS).map((op) => (a: number, b: number) => t(op(a, b))),
  (a: number) => t(a),
  (_: number, b: number) => t(b),
]);

/**
 * Expert line puzzles: the pictures turn. Either each picture is the one
 * before it turned a quarter turn, or the third is the lines of only one of
 * the first two, turned a quarter turn. No other rule from LINE_RULES may fit.
 */
function expertLinesRows(rng: Rng): { rows: number[][]; rule: string } {
  const clockwise = rng() < 0.5;
  const t = clockwise ? turn : (m: number) => turn(turn(turn(m)));
  const way = clockwise ? "clockwise" : "anticlockwise";
  const progression = rng() < 0.5;
  for (;;) {
    const rows = range(3).map(() => {
      const a = randomLines(rng);
      if (progression) return [a, t(a), t(t(a))];
      const b = randomLines(rng);
      return [a, b, t(a ^ b)];
    });
    if (rows.some(([a, b, c]) => c === 0 || a === b || c === a || c === b)) continue;
    const ambiguous = LINE_RULES.some(
      (f) =>
        f(rows[0][0], rows[0][1]) === rows[0][2] &&
        f(rows[1][0], rows[1][1]) === rows[1][2] &&
        f(rows[2][0], rows[2][1]) !== rows[2][2],
    );
    if (ambiguous) continue;
    return {
      rows,
      rule: progression
        ? `Each picture is the one before it turned a quarter turn ${way}.`
        : `The third picture in a row has the lines that are in only one of the first two, turned a quarter turn ${way}.`,
    };
  }
}

function linesPuzzle(rng: Rng, level: Level): Puzzle {
  if (level === 5) {
    const { rows, rule } = expertLinesRows(rng);
    return linesChoices(rng, level, rows, rule);
  }
  const op: LineOp =
    level <= 2 ? "or" : level === 3 ? pick(rng, ["and", "aNotB", "xor"] as LineOp[]) : "xor";
  for (;;) {
    const rows = range(3).map(() => {
      const a = randomLines(rng);
      const b = randomLines(rng);
      return [a, b, OPS[op](a, b)];
    });
    const result = rows.map((r) => r[2]);
    // Every third picture shows something new, and only this rule explains the first two rows.
    if (rows.some(([a, b, c]) => c === 0 || c === a || c === b)) continue;
    const ambiguous = (Object.keys(OPS) as LineOp[]).some(
      (o) =>
        o !== op &&
        OPS[o](rows[0][0], rows[0][1]) === result[0] &&
        OPS[o](rows[1][0], rows[1][1]) === result[1] &&
        OPS[o](rows[2][0], rows[2][1]) !== result[2],
    );
    if (ambiguous) continue;
    return linesChoices(rng, level, rows, OP_TEXT[op]);
  }
}

/** The six choices: the answer with up to three of the lines nearby added or taken away. */
function linesChoices(rng: Rng, level: Level, rows: number[][], rule: string): Puzzle {
  const answer = rows[2][2];
  // With four or more lines to choose from, some three of them leave a picture whatever is taken away.
  const near = bits(rows[2][0] | rows[2][1] | answer);
  const pool = near.length >= 4 ? near : range(LINE_SEGMENTS.length);
  for (;;) {
    const flips = shuffle(rng, pool).slice(0, 3);
    const choice = (mask: number) =>
      flips.reduce((m, b, i) => (mask & (1 << i) ? m ^ (1 << b) : m), answer) & ALL_LINES;
    if (range(8).some((mask) => choice(mask) === 0)) continue;
    const { options, answerIndex } = balancedOptions(rng, choice);
    const cell = (segments: number): LinesCell => ({ kind: "lines", segments });
    return {
      level,
      cells: rows.flat().map(cell),
      options: options.map(cell),
      answer: answerIndex,
      rules: [rule],
    };
  }
}

/* ---------- Stripes, arrows, bars and frames ---------- */

/**
 * One attribute of a picture with three attributes, such as the number of
 * stripes. Values are stored from 0; the rules in words come from here.
 */
type AttrSpec = {
  n: number;
  ordered: boolean;
  cyclic: boolean;
  /** Counts and heights: the third can be the first two added together. */
  arithmetic: boolean;
  /** Steps a row rule may take, such as [1, -1]. */
  steps: number[];
  /** For "stays the same along a row": "number of stripes". */
  name: string;
  /** "Each row has 1, 2 and 4 stripes." */
  three: (vals: number[]) => string;
  /** "the number of stripes goes up by one", followed by where. */
  step: (step: number) => string;
  /** "as many stripes as the first two together", after "The third picture in a row has". */
  sum?: string;
};
type AttrKind = { attrs: AttrSpec[]; make: (v: number[]) => Cell };

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Like `countSum`: the third value in a row is the first two added together, the row sums all different when they can be. */
function sumGrid(rng: Rng, n: number, text: string): Grid {
  // 1-based values a + b ≤ n, grouped by their sum.
  const bySum = range(n + 1)
    .map((s) =>
      range(s)
        .slice(1)
        .map((a) => [a, s - a])
        .filter(([a, b]) => a >= 1 && b >= 1),
    )
    .filter((g) => g.length > 0);
  const groups =
    bySum.length >= 3 ? shuffle(rng, bySum).slice(0, 3) : range(3).map(() => pick(rng, bySum));
  const rows = groups.map((g) => pick(rng, g));
  return { values: at((r, c) => (c < 2 ? rows[r][c] : rows[r][0] + rows[r][1]) - 1), text };
}

function attrGrid(rng: Rng, a: AttrSpec, level: Level): { grid: Grid; byRow: boolean } {
  const step = pick(rng, a.steps);
  const options: (() => { grid: Grid; byRow: boolean })[] =
    level < 5
      ? [
          () => ({ grid: threeOfEach(rng, a.n, (v) => a.three(v)), byRow: true }),
          () => ({
            grid: perRow(
              rng,
              a.n,
              `The ${a.name} stays the same along a row and changes from row to row.`,
            ),
            byRow: true,
          }),
          ...(a.ordered
            ? [
                () => ({
                  grid: steps(
                    rng,
                    a.n,
                    step,
                    a.cyclic,
                    `${capitalize(a.step(step))} from left to right.`,
                  ),
                  byRow: true,
                }),
              ]
            : []),
        ]
      : [
          () => ({ grid: threeOfEach(rng, a.n, (v) => a.three(v)), byRow: true }),
          () => ({
            grid: perColumn(
              rng,
              a.n,
              `The ${a.name} stays the same down each column and changes from column to column.`,
            ),
            byRow: false,
          }),
          ...(a.ordered
            ? [
                () => ({
                  grid: columnSteps(
                    rng,
                    a.n,
                    step,
                    a.cyclic,
                    `Down each column, ${a.step(step)} from row to row.`,
                  ),
                  byRow: false,
                }),
              ]
            : []),
          ...(a.sum
            ? [
                () => ({
                  grid: sumGrid(rng, a.n, `The third picture in a row has ${a.sum}.`),
                  byRow: false,
                }),
              ]
            : []),
        ];
  return pick(rng, options)();
}

/** Another value for an attribute, close enough to the right one to tempt. */
function attrAlternative(rng: Rng, a: AttrSpec, right: number, seen: number[]): number {
  if (a.ordered) {
    const near = [right - 1, right + 1, ...(a.cyclic ? [right + 2, right - 2] : [])]
      .map((v) => (a.cyclic ? ((v % a.n) + a.n) % a.n : v))
      .filter((v) => v >= 0 && v < a.n && v !== right);
    return pick(rng, near);
  }
  const inPuzzle = [...new Set(seen)].filter((v) => v !== right);
  if (inPuzzle.length > 0 && rng() < 0.8) return pick(rng, inPuzzle);
  return pick(
    rng,
    range(a.n).filter((v) => v !== right),
  );
}

function attrPuzzle(rng: Rng, kind: AttrKind, level: Level): Puzzle {
  const A = kind.attrs.length;
  for (;;) {
    const nVary = level === 1 ? 1 : level === 2 ? 2 : level === 3 ? 2 + int(rng, A - 1) : A;
    const varying = new Set(shuffle(rng, range(A)).slice(0, nVary));
    let tricky = false;
    const grids = kind.attrs.map((a, i) => {
      if (!varying.has(i)) return constant(rng, a.n);
      const { grid, byRow } = attrGrid(rng, a, level);
      if (!byRow) tricky = true;
      return grid;
    });
    if (level === 5 && !tricky) continue;
    if (!grids.every((g, i) => fair(g, kind.attrs[i]))) continue;

    const vals = (i: number) => grids.map((g) => g.values[i]);
    // A last row or column that repeats another shows the answer outright.
    const key = (i: number) => vals(i).join();
    const repeats = (line: (k: number) => number[]) =>
      [0, 1].some((j) => line(j).every((cell, k) => key(cell) === key(line(2)[k])));
    if (
      level > 1 &&
      (repeats((r) => [r * 3, r * 3 + 1, r * 3 + 2]) || repeats((c) => [c, c + 3, c + 6]))
    )
      continue;
    const answer = vals(8);
    const order = [
      ...shuffle(
        rng,
        range(A).filter((i) => varying.has(i)),
      ),
      ...shuffle(
        rng,
        range(A).filter((i) => !varying.has(i)),
      ),
    ].slice(0, 3);
    const alternatives = order.map((i) => ({
      i,
      v: attrAlternative(rng, kind.attrs[i], answer[i], grids[i].values),
    }));
    const { options, answerIndex } = balancedOptions(rng, (mask) => {
      const v = [...answer];
      alternatives.forEach(({ i, v: x }, bit) => {
        if (mask & (1 << bit)) v[i] = x;
      });
      return v;
    });
    return {
      level,
      cells: range(9).map((i) => kind.make(vals(i))),
      options: options.map(kind.make),
      answer: answerIndex,
      rules: [
        ...grids.map((g) => g.text).filter((t): t is string => t !== null),
        ...(grids.some((g) => g.text === null) ? ["Everything else stays the same."] : []),
      ],
    };
  }
}

const upDown = (step: number, more: string, less: string) =>
  `${step > 0 ? more : less} by ${COUNT_WORDS[Math.abs(step)]}`;

const STRIPES: AttrKind = {
  attrs: [
    {
      n: 4,
      ordered: true,
      cyclic: false,
      arithmetic: true,
      steps: [1, -1],
      name: "number of stripes",
      three: (v) => `Each row has ${list(v.map((i) => String(i + 1)))} stripes.`,
      step: (s) => `the number of stripes goes ${upDown(s, "up", "down")}`,
      sum: "as many stripes as the first two together",
    },
    {
      n: 3,
      ordered: false,
      cyclic: false,
      arithmetic: false,
      steps: [],
      name: "direction of the stripes",
      three: () => "Each row has horizontal, vertical and slanting stripes.",
      step: () => "",
    },
    {
      n: 3,
      ordered: true,
      cyclic: false,
      arithmetic: false,
      steps: [1, -1],
      name: "thickness of the stripes",
      three: () => "Each row has thin, medium and thick stripes.",
      step: (s) => `the stripes get ${s > 0 ? "thicker" : "thinner"}`,
    },
  ],
  make: ([count, dir, weight]) => ({ kind: "stripes", count: count + 1, dir, weight }),
};

const ARROWS: AttrKind = {
  attrs: [
    {
      n: 8,
      ordered: true,
      cyclic: true,
      arithmetic: false,
      steps: [1, 2, 3, -1, -2, -3],
      name: "direction of the arrows",
      three: (v) => `Each row has arrows pointing ${list(v.map((i) => DIRECTIONS[i]))}.`,
      step: (s) => `the arrows turn ${turnText(s)}`,
    },
    {
      n: 3,
      ordered: false,
      cyclic: false,
      arithmetic: false,
      steps: [],
      name: "kind of arrow",
      three: () =>
        "Each row has an arrow with one head, one with a double head and one with a bar at the tail.",
      step: () => "",
    },
    {
      n: 3,
      ordered: true,
      cyclic: false,
      arithmetic: false,
      steps: [1, -1],
      name: "number of arrows",
      three: () => "Each row has one, two and three arrows.",
      step: (s) => `the number of arrows goes ${upDown(s, "up", "down")}`,
    },
  ],
  make: ([dir, heads, count]) => ({ kind: "arrows", dir, heads, count: count + 1 }),
};

const BAR_NAMES = ["left", "middle", "right"];
const BARS: AttrKind = {
  attrs: BAR_NAMES.map((bar) => ({
    n: 5,
    ordered: true,
    cyclic: false,
    arithmetic: true,
    steps: [1, -1, 2, -2],
    name: `height of the ${bar} bar`,
    three: (v: number[]) =>
      `Each row has the ${bar} bar ${list(v.map((i) => String(i + 1)))} high.`,
    step: (s: number) =>
      `the ${bar} bar ${s > 0 ? "grows" : "shrinks"} by ${COUNT_WORDS[Math.abs(s)]}`,
    sum: `its ${bar} bar as tall as the ${bar} bars of the first two together`,
  })),
  make: (heights) => ({ kind: "bars", heights: heights.map((h) => h + 1) }),
};

const FRAMES: AttrKind = {
  attrs: [
    {
      n: 3,
      ordered: false,
      cyclic: false,
      arithmetic: false,
      steps: [],
      name: "frame",
      three: () => "Each row has a thin, a thick and a double frame.",
      step: () => "",
    },
    {
      n: 3,
      ordered: true,
      cyclic: false,
      arithmetic: false,
      steps: [1, -1],
      name: "colour of the inner square",
      three: () => "Each row has a white, a grey and a black inner square.",
      step: (s) => `the inner square gets ${s > 0 ? "darker" : "lighter"}`,
    },
    {
      n: 3,
      ordered: true,
      cyclic: false,
      arithmetic: false,
      steps: [1, -1],
      name: "size of the inner square",
      three: () => "Each row has a small, a medium and a large inner square.",
      step: (s) => `the inner square gets ${s > 0 ? "bigger" : "smaller"}`,
    },
  ],
  make: ([rim, fill, size]) => ({ kind: "frames", rim, fill, size }),
};

/* ---------- Tiles and dots ---------- */

/**
 * Pictures made of parts that are on or off: the black triangles of a tile, or
 * the small squares of a dots picture. Their rules turn, mirror, swap black
 * and white (the negative), or lay the first two pictures of a row together.
 */
type MaskSpec = {
  kind: "tiles" | "dots" | "paths";
  size: number;
  /** Where each part goes on a quarter turn clockwise. */
  turn: number[];
  /** Where each part goes in a mirror image from left to right. */
  mirror: number[];
  /** Tiles only: where each part goes on an eighth of a turn, one place round the centre. */
  eighth?: number[];
  /** The rules in words: a place that "is black", "has a square", … */
  words: { is: string; either: string; both: string; xor: string };
};

const TILES: MaskSpec = {
  kind: "tiles",
  size: 8,
  turn: range(8).map((i) => (i + 2) % 8),
  mirror: range(8).map((i) => 7 - i),
  eighth: range(8).map((i) => (i + 1) % 8),
  words: {
    is: "is black",
    either: "is black",
    both: "are black",
    xor: "where both are black, it is white",
  },
};
const DOTS: MaskSpec = {
  kind: "dots",
  size: 9,
  turn: range(9).map((i) => (i % 3) * 3 + (2 - Math.floor(i / 3))),
  mirror: range(9).map((i) => Math.floor(i / 3) * 3 + (2 - (i % 3))),
  words: {
    is: "has a square",
    either: "has one",
    both: "have one",
    xor: "squares in both disappear",
  },
};

/** Where each path line goes when its points move by `f`. */
function edgeMap(f: (r: number, c: number) => [number, number]) {
  const same = (p: [number, number], q: [number, number]) => p[0] === q[0] && p[1] === q[1];
  return PATH_EDGES.map(([p, q]) => {
    const [a, b] = [f(...p), f(...q)];
    return PATH_EDGES.findIndex(
      ([x, y]) => (same(x, a) && same(y, b)) || (same(x, b) && same(y, a)),
    );
  });
}
const PATHS: MaskSpec = {
  kind: "paths",
  size: PATH_EDGES.length,
  turn: edgeMap((r, c) => [c, 2 - r]),
  mirror: edgeMap((r, c) => [r, 2 - c]),
  words: { is: "has a line", either: "has one", both: "have one", xor: "lines in both disappear" },
};

type Mask = (m: number) => number;
const permute =
  (map: number[]): Mask =>
  (m) =>
    map.reduce((out, to, from) => (m & (1 << from) ? out | (1 << to) : out), 0);
const full = (spec: MaskSpec) => (1 << spec.size) - 1;
const popcount = (m: number) => {
  let n = 0;
  for (let x = m; x; x &= x - 1) n++;
  return n;
};

/** Every turn and mirror image of a picture, with and without black and white swapped. */
function maskTransforms(spec: MaskSpec): Mask[] {
  const gens = [spec.turn, spec.mirror, ...(spec.eighth ? [spec.eighth] : [])];
  const seen = new Map<string, number[]>([[range(spec.size).join(), range(spec.size)]]);
  const queue = [range(spec.size)];
  while (queue.length > 0) {
    const p = queue.shift()!;
    for (const g of gens) {
      const q = p.map((i) => g[i]);
      const key = q.join();
      if (!seen.has(key)) {
        seen.set(key, q);
        queue.push(q);
      }
    }
  }
  const moves = [...seen.values()].map(permute);
  return [...moves, ...moves.map((t) => (m: number) => t(m) ^ full(spec))];
}

const MASK_RULES = new Map<MaskSpec, ((a: number, b: number) => number)[]>();
/** Ways to make a third picture from the first two that a solver might try. */
function maskRules(spec: MaskSpec) {
  let rules = MASK_RULES.get(spec);
  if (!rules) {
    rules = maskTransforms(spec).flatMap((t) => [
      ...Object.values(OPS).map((op) => (a: number, b: number) => t(op(a, b))),
      (a: number) => t(a),
      (_: number, b: number) => t(b),
    ]);
    MASK_RULES.set(spec, rules);
  }
  return rules;
}

type MaskRule = {
  /** The third picture of a row (or column) from the first two. */
  third: (a: number, b: number) => number;
  /** For a rule where each picture comes from the one before: the step. */
  step?: Mask;
  text: (column: boolean) => string;
};

function maskRule(rng: Rng, spec: MaskSpec, level: Level): MaskRule {
  const all = full(spec);
  const tiles = spec.kind === "tiles";
  const cw = rng() < 0.5;
  const way = cw ? "clockwise" : "anticlockwise";
  const turn = permute(spec.turn);
  const quarter: Mask = cw ? turn : (m) => turn(turn(turn(m)));
  const third = (column: boolean) =>
    column ? "The bottom picture in a column" : "The third picture in a row";
  const firstTwo = (column: boolean) => (column ? "the two above it" : "the first two");
  const each = (column: boolean) =>
    column
      ? "Down each column, each picture is the one above it"
      : "Each picture is the one before it";
  const w = spec.words;
  const where = (what: string) => (column: boolean) =>
    `${third(column)} ${w.is} ${what.replaceAll("FIRST_TWO", firstTwo(column))}.`;

  const combine = (
    op: "or" | "xor" | "and" | "nor" | "xnor",
    after: Mask = (m) => m,
    also = "",
  ): MaskRule => {
    const f = {
      or: OPS.or,
      xor: OPS.xor,
      and: OPS.and,
      nor: (a: number, b: number) => (a | b) ^ all,
      xnor: (a: number, b: number) => a ^ b ^ all,
    }[op];
    const text = {
      or: where(`wherever either of FIRST_TWO ${w.either}`),
      xor: where(`where exactly one of FIRST_TWO ${w.either}; ${w.xor}`),
      and: where(`only where both of FIRST_TWO ${w.both}`),
      nor: where(`only where neither of FIRST_TWO ${w.either}`),
      xnor: (column: boolean) =>
        tiles
          ? `${third(column)} is the negative of ${firstTwo(column)} laid together: white where exactly one of them is black, black everywhere else.`
          : `${third(column)} has a square in every place where both or neither of ${firstTwo(column)} have one.`,
    }[op];
    return {
      third: (a: number, b: number) => after(f(a, b)),
      text: (column: boolean) => text(column).replace(/\.$/, `${also}.`),
    };
  };
  const progression = (step: Mask, how: string): MaskRule => ({
    third: (_, b) => step(b),
    step,
    text: (column) => `${each(column)} ${how}.`,
  });

  const turning = () => progression(quarter, `turned a quarter turn ${way}`);
  // Paths are lines, not areas: no negative, and more turning.
  if (spec.kind === "paths") {
    if (level <= 2) return turning();
    if (level === 3) return pick(rng, [turning, () => combine("or")])();
    if (level === 4) return pick(rng, [() => combine("xor"), () => combine("and")])();
    return pick(rng, [
      () => combine("or", quarter, `, all turned a quarter turn ${way}`),
      () => combine("xor", quarter, `, all turned a quarter turn ${way}`),
    ])();
  }

  switch (level) {
    case 1:
    case 2:
      return combine("or");
    case 3:
      return pick(rng, [turning, () => combine("xor"), () => combine("and")])();
    case 4:
      return pick(rng, [
        () =>
          tiles
            ? progression(
                permute(cw ? spec.eighth! : range(8).map((i) => (i + 7) % 8)),
                `turned an eighth of a turn ${way}: every black triangle moves one place round the centre`,
              )
            : turning(),
        () => combine("nor"),
        () => combine(tiles ? "xnor" : "xor"),
      ])();
    case 5:
      return pick(rng, [
        () =>
          progression(
            (m) => quarter(m) ^ all,
            tiles
              ? `turned a quarter turn ${way}, with black and white swapped`
              : `turned a quarter turn ${way}, with the squares moved to the empty places`,
          ),
        () => combine("xor", quarter, `, all turned a quarter turn ${way}`),
        () => combine("nor"),
      ])();
  }
}

function randomMask(rng: Rng, spec: MaskSpec) {
  if (spec.kind === "paths") {
    // A line of two to four strokes, each starting where the last one ended.
    for (;;) {
      let at: [number, number] = [int(rng, 3), int(rng, 3)];
      let m = 0;
      const n = 2 + int(rng, 3);
      for (let k = 0; k < n; k++) {
        const next = PATH_EDGES.map((e, i) => ({ e, i })).filter(
          ({ e: [p, q], i }) =>
            !(m & (1 << i)) &&
            ((p[0] === at[0] && p[1] === at[1]) || (q[0] === at[0] && q[1] === at[1])),
        );
        if (next.length === 0) break;
        const { e, i } = pick(rng, next);
        m |= 1 << i;
        at = e[0][0] === at[0] && e[0][1] === at[1] ? e[1] : e[0];
      }
      if (popcount(m) >= 2) return m;
    }
  }
  return shuffle(rng, range(spec.size))
    .slice(0, 2 + int(rng, 3))
    .reduce((m, b) => m | (1 << b), 0);
}

/** True when a rule other than the puzzle's own fits the rows, or the columns, and gives another answer. */
function maskAmbiguous(spec: MaskSpec, grid: number[]) {
  return [true, false].some((across) => {
    const L = (i: number, j: number) => (across ? grid[i * 3 + j] : grid[j * 3 + i]);
    return maskRules(spec).some(
      (f) =>
        f(L(0, 0), L(0, 1)) === L(0, 2) &&
        f(L(1, 0), L(1, 1)) === L(1, 2) &&
        f(L(2, 0), L(2, 1)) !== L(2, 2),
    );
  });
}

function maskPuzzle(rng: Rng, spec: MaskSpec, level: Level): Puzzle {
  const all = full(spec);
  const rule = maskRule(rng, spec, level);
  const column = level === 5 && rng() < 0.5;
  for (;;) {
    const rows = range(3).map(() => {
      const a = randomMask(rng, spec);
      const b = rule.step ? rule.step(a) : randomMask(rng, spec);
      return [a, b, rule.third(a, b)];
    });
    if (rows.some(([a, b, c]) => c === 0 || c === all || a === b || c === a || c === b)) continue;
    const grid = column ? range(9).map((i) => rows[i % 3][Math.floor(i / 3)]) : rows.flat();
    if (maskAmbiguous(spec, grid)) continue;

    // Choices: the answer, two from rules that don't fit (the kind of mistake
    // people make, such as forgetting the negative), and small changes to the answer.
    const answer = grid[8];
    const [a, b] = column ? [grid[2], grid[5]] : [grid[6], grid[7]];
    const traps = shuffle(rng, [...new Set(maskRules(spec).map((f) => f(a, b)))])
      .filter((m) => m !== answer && m !== 0 && m !== all)
      .sort((x, y) => popcount(x ^ answer) - popcount(y ^ answer))
      .slice(0, 2);
    const near = shuffle(rng, range(spec.size));
    const flips = [
      ...near.map((i) => answer ^ (1 << i)),
      ...near.flatMap((i, k) => near.slice(k + 1).map((j) => answer ^ (1 << i) ^ (1 << j))),
    ];
    const options = [answer, ...traps];
    for (const m of flips) {
      if (options.length === 6) break;
      if (m !== 0 && m !== all && !options.includes(m)) options.push(m);
    }
    const order = shuffle(rng, options);
    const cell = (m: number): Cell =>
      spec.kind === "tiles"
        ? { kind: "tiles", black: m }
        : spec.kind === "dots"
          ? { kind: "dots", dots: m }
          : { kind: "paths", edges: m };
    return {
      level,
      cells: grid.map(cell),
      options: order.map(cell),
      answer: order.indexOf(answer),
      rules: [rule.text(column)],
    };
  }
}

/* ---------- Choices ---------- */

/**
 * Six choices from three changes to the answer: every on/off combination of
 * the changes makes a picture (eight in all), the answer is the one with none.
 * Each right value then appears in about half the choices, so counting which
 * values are most common doesn't give the answer away.
 */
function balancedOptions<C>(
  rng: Rng,
  make: (mask: number) => C,
): { options: C[]; answerIndex: number } {
  const masks = shuffle(rng, [0, ...shuffle(rng, range(8).slice(1)).slice(0, 5)]);
  return { options: masks.map(make), answerIndex: masks.indexOf(0) };
}

/* ---------- The test ---------- */

export const TEST_LENGTH = 45;
export const TEST_MINUTES = 20;

/** How many puzzles of each level, easiest first. */
const PLAN: [Level, number][] = [
  [1, 5],
  [2, 8],
  [3, 10],
  [4, 10],
  [5, 12],
];

export function makePuzzle(rng: Rng, level: Level): Puzzle {
  const r = rng();
  type Make = (rng: Rng, level: Level) => Puzzle;
  const attr =
    (kind: AttrKind): Make =>
    (rng, level) =>
      attrPuzzle(rng, kind, level);
  const mask =
    (spec: MaskSpec): Make =>
    (rng, level) =>
      maskPuzzle(rng, spec, level);
  // Shares of each kind of puzzle; the warm-up keeps to the simplest pictures.
  const shares: [number, Make][] =
    level === 1
      ? [
          [0.45, shapesPuzzle],
          [0.2, dialPuzzle],
          [0.2, attr(STRIPES)],
          [0.15, attr(FRAMES)],
        ]
      : [
          [0.16, shapesPuzzle],
          [0.1, dialPuzzle],
          [0.07, linesPuzzle],
          [0.12, mask(TILES)],
          [0.08, mask(DOTS)],
          [0.08, mask(PATHS)],
          [0.1, attr(STRIPES)],
          [0.1, attr(ARROWS)],
          [0.1, attr(BARS)],
          [0.09, attr(FRAMES)],
        ];
  let sum = 0;
  for (const [share, make] of shares) {
    sum += share;
    if (r < sum) return make(rng, level);
  }
  return shares[shares.length - 1][1](rng, level);
}

/** A whole test: 45 puzzles from easy to hard. */
export function makeTest(seed: number): Puzzle[] {
  const rng = makeRng(seed);
  return PLAN.flatMap(([level, n]) => range(n).map(() => makePuzzle(rng, level)));
}
