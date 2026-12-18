/**
 * Kiemurajono ("winding row") puzzles for /aptitude/kiemurajono. A row of
 * figures winds across the board like a snake: the first line left to right,
 * the next right to left, and so on. Each feature of the figures (shape,
 * colour, size, a dot in the middle) repeats in a cycle of its own, and the
 * cycles can be of different lengths, so the whole figure repeats only
 * rarely. The last one or two figures are missing; each is picked from eight
 * choices. The puzzles are made by Talentloom in the format of the winding
 * rows in Finnish aptitude tests.
 */
import { makeRng, type Rng } from "./reasoningTest";

export const BEAD_SHAPES = [
  "hexagon",
  "circle",
  "square",
  "oval",
  "flower",
  "star",
  "cog",
  "rosette",
] as const;
export type BeadShape = (typeof BEAD_SHAPES)[number];
export const BEAD_COLORS = ["blue", "yellow", "black", "white", "grey"] as const;
export type BeadColor = (typeof BEAD_COLORS)[number];
export type BeadSize = 0 | 1 | 2;
const BEAD_SIZES: BeadSize[] = [0, 1, 2];
export const SIZE_NAMES = ["small", "medium", "large"] as const;

export type Bead = { shape: BeadShape; color: BeadColor; size: BeadSize; dot: boolean };

/** Each feature's cycle, from the first figure on; one value means it never changes. */
export type Cycles = {
  shape: BeadShape[];
  color: BeadColor[];
  size: BeadSize[];
  dot: boolean[];
};
type Feature = keyof Cycles;
const FEATURES: Feature[] = ["shape", "color", "size", "dot"];
const POOLS: { [F in Feature]: Cycles[F] } = {
  shape: [...BEAD_SHAPES],
  color: [...BEAD_COLORS],
  size: BEAD_SIZES,
  dot: [false, true],
};

export const KIEMURA_LEVELS = [1, 2, 3, 4] as const;
export type KiemuraLevel = (typeof KIEMURA_LEVELS)[number];
export const KIEMURA_LEVEL_NAMES: Record<KiemuraLevel, string> = {
  1: "Easy",
  2: "Medium",
  3: "Hard",
  4: "Hardest",
};

export type KiemuraPuzzle = {
  level: KiemuraLevel;
  cycles: Cycles;
  /** Figures on one line of the board. */
  perRow: number;
  /** The figures shown, in the order the row runs. */
  shown: Bead[];
  /** The missing figures that come next, one or two. */
  missing: Bead[];
  /** Eight choices. */
  options: Bead[];
  /** For each missing figure, the choice that is right. */
  answer: number[];
  /** The rules, a sentence each. */
  rules: string[];
};

/** How many puzzles a test has, and of which level, easiest first. */
const PLAN: KiemuraLevel[] = [1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 4, 4, 4, 4];
export const KIEMURA_LENGTH = PLAN.length;
/** A suggested time limit: about a minute a puzzle. */
export const KIEMURA_MINUTES = 20;
export const OPTION_COUNT = 8;

const pick = <T>(rng: Rng, xs: readonly T[]): T => xs[Math.floor(rng() * xs.length)];
const between = (rng: Rng, lo: number, hi: number) => lo + Math.floor(rng() * (hi - lo + 1));

function shuffle<T>(rng: Rng, xs: readonly T[]): T[] {
  const out = [...xs];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** True when the cycle is really a shorter one repeated (A B A B is just A B). */
export function hasShorterPeriod<T>(values: readonly T[]): boolean {
  const p = values.length;
  for (let q = 1; q < p; q++) {
    if (p % q === 0 && values.every((v, i) => v === values[i % q])) return true;
  }
  return false;
}

/** A cycle of length `period` of two or three of the feature's values, each used. */
function makeCycle<T>(rng: Rng, pool: readonly T[], period: number): T[] {
  const kinds = Math.min(pool.length, period, period >= 4 && rng() < 0.4 ? 3 : 2);
  const values = shuffle(rng, pool).slice(0, kinds);
  for (;;) {
    const cycle = Array.from({ length: period }, (_, i) =>
      i < kinds ? values[i] : pick(rng, values),
    );
    const mixed = shuffle(rng, cycle);
    if (!hasShorterPeriod(mixed)) return mixed;
  }
}

export const beadAt = (c: Cycles, i: number): Bead => ({
  shape: c.shape[i % c.shape.length],
  color: c.color[i % c.color.length],
  size: c.size[i % c.size.length],
  dot: c.dot[i % c.dot.length],
});

export const beadKey = (b: Bead) => `${b.shape}/${b.color}/${b.size}/${b.dot ? 1 : 0}`;
export const sameBead = (a: Bead, b: Bead) => beadKey(a) === beadKey(b);

export function describeBead(b: Bead): string {
  return `${SIZE_NAMES[b.size]} ${b.color} ${b.shape}${b.dot ? " with a dot" : ""}`;
}

const valueName = (f: Feature, v: Cycles[Feature][number]): string =>
  f === "size" ? SIZE_NAMES[v as BeadSize] : f === "dot" ? (v ? "dot" : "no dot") : String(v);

function describeRules(c: Cycles): string[] {
  const rules: string[] = [];
  const names: Record<Feature, string> = {
    shape: "The shape",
    color: "The colour",
    size: "The size",
    dot: "The dot",
  };
  for (const f of FEATURES) {
    const values = c[f] as readonly Cycles[Feature][number][];
    if (values.length > 1) {
      rules.push(
        `${names[f]} repeats every ${values.length} figures: ${values
          .map((v) => valueName(f, v))
          .join(", ")}, then the same again.`,
      );
    }
  }
  const first = beadAt(c, 0);
  if (c.shape.length === 1) rules.push(`Every figure is a ${first.shape}.`);
  if (c.color.length === 1) rules.push(`Every figure is ${first.color}.`);
  if (c.size.length === 1) rules.push(`Every figure is ${SIZE_NAMES[first.size]}.`);
  if (c.dot.length === 1 && first.dot) rules.push("Every figure has a dot.");
  return rules;
}

type Spec = {
  /** How many features change, and the cycle lengths they can have. */
  changing: [number, number];
  periods: number[];
  /** Whether the changing features must not all have the same cycle length. */
  mixedPeriods: boolean;
  blanks: () => number;
  perRow: number[];
};

const SPECS: Record<KiemuraLevel, (rng: Rng) => Spec> = {
  1: () => ({
    changing: [1, 1],
    periods: [2, 3],
    mixedPeriods: false,
    blanks: () => 1,
    perRow: [5],
  }),
  2: (rng) => ({
    changing: [2, 2],
    periods: [2, 3, 4],
    mixedPeriods: false,
    blanks: () => (rng() < 0.5 ? 1 : 2),
    perRow: [5, 6],
  }),
  3: () => ({
    changing: [2, 3],
    periods: [3, 4, 5],
    mixedPeriods: true,
    blanks: () => 2,
    perRow: [5, 6],
  }),
  4: () => ({
    changing: [3, 4],
    periods: [3, 4, 5, 6],
    mixedPeriods: true,
    blanks: () => 2,
    perRow: [6],
  }),
};

/** Up to 8 choices: the missing figures, and figures one feature away from them or seen in the row. */
function makeOptions(rng: Rng, c: Cycles, shown: Bead[], missing: Bead[]): Bead[] {
  const answers = missing.filter((b, i) => missing.findIndex((m) => sameBead(m, b)) === i);
  const near: Bead[] = [];
  const far: Bead[] = [];
  for (const b of answers) {
    for (const f of FEATURES) {
      for (const v of POOLS[f] as readonly Cycles[Feature][number][]) {
        if (v === b[f]) continue;
        const variant = { ...b, [f]: v } as Bead;
        // A value the row uses makes a choice that looks right at a glance.
        ((c[f] as readonly unknown[]).includes(v) ? near : far).push(variant);
      }
    }
  }
  const taken = new Set(answers.map(beadKey));
  const chosen: Bead[] = [];
  const take = (from: Bead[], upTo: number) => {
    for (const b of from) {
      if (chosen.length >= upTo) return;
      const k = beadKey(b);
      if (taken.has(k)) continue;
      taken.add(k);
      chosen.push(b);
    }
  };
  const room = OPTION_COUNT - answers.length;
  const nearMix = shuffle(rng, near);
  const seen = shuffle(rng, shown);
  take(nearMix, Math.min(4, room));
  take(seen, Math.min(5, room));
  take(nearMix, room);
  take(shuffle(rng, far), room);
  take(seen, room);
  return shuffle(rng, [...answers, ...chosen]);
}

export function makeKiemura(rng: Rng, level: KiemuraLevel): KiemuraPuzzle {
  const spec = SPECS[level](rng);
  const changing = between(rng, spec.changing[0], spec.changing[1]);
  // The dot is the subtlest feature: it changes only from the medium level on.
  const candidates = level === 1 ? (["shape", "color", "size"] as Feature[]) : FEATURES;
  const moving = shuffle(rng, candidates).slice(0, changing);
  let periods: number[];
  do {
    periods = moving.map(() => pick(rng, spec.periods));
  } while (spec.mixedPeriods && new Set(periods).size < 2);

  const cycles: Cycles = {
    shape: [pick(rng, BEAD_SHAPES)],
    color: [pick(rng, BEAD_COLORS)],
    size: [pick(rng, [1, 2] as BeadSize[])],
    dot: [rng() < 0.2],
  };
  moving.forEach((f, i) => {
    (cycles as Record<Feature, unknown[]>)[f] = makeCycle(
      rng,
      POOLS[f] as readonly unknown[],
      periods[i],
    );
  });

  const blanks = spec.blanks();
  const perRow = pick(rng, spec.perRow);
  const longest = Math.max(...periods);
  // Each cycle is seen at least twice over before the gap.
  let rows = 3;
  let lastShown = between(rng, 2, perRow - blanks);
  let shownCount = (rows - 1) * perRow + lastShown;
  while (shownCount < 2 * longest + 1) {
    rows++;
    shownCount = (rows - 1) * perRow + lastShown;
  }
  if (level === 4 && rng() < 0.4) {
    rows++;
    lastShown = between(rng, 1, perRow - blanks);
    shownCount = (rows - 1) * perRow + lastShown;
  }

  const shown = Array.from({ length: shownCount }, (_, i) => beadAt(cycles, i));
  const missing = Array.from({ length: blanks }, (_, i) => beadAt(cycles, shownCount + i));
  const options = makeOptions(rng, cycles, shown, missing);
  return {
    level,
    cycles,
    perRow,
    shown,
    missing,
    options,
    answer: missing.map((m) => options.findIndex((o) => sameBead(o, m))),
    rules: describeRules(cycles),
  };
}

/** A test: the puzzles of the plan, easiest first. */
export function makeKiemuraTest(seed: number): KiemuraPuzzle[] {
  const rng = makeRng(seed);
  return PLAN.map((level) => makeKiemura(rng, level));
}
