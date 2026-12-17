/**
 * Picture puzzles for the reasoning practice test (/practice-test).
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
export type Cell = ShapesCell | DialCell | LinesCell;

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
  }
}

export function cellKey(c: Cell): string {
  switch (c.kind) {
    case "shapes":
      return `s${c.shape}.${c.count}.${c.fill}.${c.size}`;
    case "dial":
      return `d${c.hand}.${c.dot}.${c.rim}`;
    case "lines":
      return `l${c.segments}`;
  }
}

export type Level = 1 | 2 | 3 | 4;
export const LEVEL_NAMES: Record<Level, string> = {
  1: "Warm-up",
  2: "Basic",
  3: "Hard",
  4: "Hardest",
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
  const grids = Object.fromEntries(
    SHAPES_ATTRS.map((a) => [a, shapesGrid(rng, a, varying.has(a))]),
  ) as Record<ShapesAttr, Grid>;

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
      "Everything else stays the same.",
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

function dialPuzzle(rng: Rng, level: Level): Puzzle {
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
    rules: [hand.text, dot.text, rim.text, "Everything else stays the same."].filter(
      (t): t is string => t !== null,
    ),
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

function linesPuzzle(rng: Rng, level: Level): Puzzle {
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

    const answer = result[2];
    const near = bits(rows[2][0] | rows[2][1]);
    const flips = shuffle(rng, near.length >= 3 ? near : range(LINE_SEGMENTS.length)).slice(0, 3);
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
      rules: [OP_TEXT[op]],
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
  [1, 9],
  [2, 12],
  [3, 14],
  [4, 10],
];

export function makePuzzle(rng: Rng, level: Level): Puzzle {
  const r = rng();
  switch (level) {
    case 1:
      return r < 0.65 ? shapesPuzzle(rng, 1) : dialPuzzle(rng, 1);
    case 2:
      return r < 0.5 ? shapesPuzzle(rng, 2) : r < 0.75 ? dialPuzzle(rng, 2) : linesPuzzle(rng, 2);
    case 3:
      return r < 0.45 ? shapesPuzzle(rng, 3) : r < 0.7 ? dialPuzzle(rng, 3) : linesPuzzle(rng, 3);
    case 4:
      return r < 0.6 ? shapesPuzzle(rng, 4) : r < 0.75 ? dialPuzzle(rng, 4) : linesPuzzle(rng, 4);
  }
}

/** A whole test: 45 puzzles from easy to hard. */
export function makeTest(seed: number): Puzzle[] {
  const rng = makeRng(seed);
  return PLAN.flatMap(([level, n]) => range(n).map(() => makePuzzle(rng, level)));
}
