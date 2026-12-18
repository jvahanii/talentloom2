/**
 * Serpentine sequence puzzles for /aptitude/serpentine-sequence. A row of
 * figures winds across the board like a snake: the first line left to right,
 * the next right to left, and so on. Each feature of the figures (shape,
 * colour, size, a dot in the middle) follows a rule of its own: it repeats in
 * a cycle, comes in runs, goes there and back, grows a run at a time, or goes
 * with another feature. The rules can have different lengths, so the whole
 * figure repeats only rarely. The last one or two figures are missing; each
 * is picked from eight choices. The puzzles are made by Talentloom in the
 * format of the winding rows in Finnish aptitude tests, and a test can have
 * as many as the visitor chooses.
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
export const BEAD_COLORS = ["pink", "turquoise", "black", "white", "grey"] as const;
export type BeadColor = (typeof BEAD_COLORS)[number];
export type BeadSize = 0 | 1 | 2;
const BEAD_SIZES: BeadSize[] = [0, 1, 2];
export const SIZE_NAMES = ["small", "medium", "large"] as const;

export type Bead = { shape: BeadShape; color: BeadColor; size: BeadSize; dot: boolean };
export type Feature = keyof Bead;
type Value = Bead[Feature];
const FEATURES: Feature[] = ["shape", "color", "size", "dot"];
const POOLS: Record<Feature, readonly Value[]> = {
  shape: BEAD_SHAPES,
  color: BEAD_COLORS,
  size: BEAD_SIZES,
  dot: [false, true],
};

/** How one feature changes along the row. */
export type Rule =
  /** Never changes. */
  | { kind: "same"; value: Value }
  /** The values in turn, then the same again. */
  | { kind: "cycle"; values: Value[] }
  /** Each value `run` times in a row, then the next; then the same again. */
  | { kind: "runs"; values: Value[]; run: number }
  /** From the first value to the last and back: A B C B, A B C B … */
  | { kind: "bounce"; values: Value[] }
  /** `start` × base, then mark; one more base, then mark; and so on. */
  | { kind: "growing"; base: Value; mark: Value; start: number }
  /** Set by another feature: each of its values brings one of this feature's. */
  | { kind: "follows"; leader: Feature; pairs: [Value, Value][] };
export type Rules = Record<Feature, Rule>;
export type RuleKind = Rule["kind"];

export const SERPENTINE_LEVELS = [1, 2, 3, 4] as const;
export type SerpentineLevel = (typeof SERPENTINE_LEVELS)[number];
export const SERPENTINE_LEVEL_NAMES: Record<SerpentineLevel, string> = {
  1: "Easy",
  2: "Medium",
  3: "Hard",
  4: "Hardest",
};

export type SerpentinePuzzle = {
  level: SerpentineLevel;
  rules: Rules;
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
  /** The rules in words, a sentence each. */
  explanation: string[];
};

/** How many puzzles a visitor can choose; every test is new, so there is no running out. */
export const SERPENTINE_MIN = 5;
export const SERPENTINE_MAX = 100;
export const SERPENTINE_SUGGESTED = [10, 20, 40, 60] as const;
export const SERPENTINE_DEFAULT_LENGTH = 20;
/** A suggested time limit: about a minute a puzzle. */
export const minutesFor = (count: number) => count;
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

/* ---------- Following a rule ---------- */

function growingAt(r: Extract<Rule, { kind: "growing" }>, i: number): Value {
  let at = 0;
  for (let run = r.start; ; run++) {
    if (i < at + run) return r.base;
    at += run;
    if (i === at) return r.mark;
    at++;
  }
}

/** One period of a repeating rule, from the first figure on. */
export function period(r: Rule): Value[] | null {
  switch (r.kind) {
    case "cycle":
      return r.values;
    case "runs":
      return r.values.flatMap((v) => Array<Value>(r.run).fill(v));
    case "bounce":
      return [...r.values, ...r.values.slice(1, -1).reverse()];
    default:
      return null;
  }
}

function valueAt(rules: Rules, f: Feature, i: number): Value {
  const r = rules[f];
  if (r.kind === "same") return r.value;
  if (r.kind === "growing") return growingAt(r, i);
  if (r.kind === "follows") {
    const lead = valueAt(rules, r.leader, i);
    return r.pairs.find(([l]) => l === lead)![1];
  }
  const p = period(r)!;
  return p[i % p.length];
}

export const beadAt = (rules: Rules, i: number): Bead => ({
  shape: valueAt(rules, "shape", i) as BeadShape,
  color: valueAt(rules, "color", i) as BeadColor,
  size: valueAt(rules, "size", i) as BeadSize,
  dot: valueAt(rules, "dot", i) as boolean,
});

/** How many figures must be shown for the rule to be seen: a repeat twice over, three growing runs. */
export function figuresNeeded(r: Rule): number {
  if (r.kind === "same" || r.kind === "follows") return 1;
  if (r.kind === "growing") return 3 * r.start + 6;
  const p = period(r)!.length;
  if (r.kind === "cycle") return 2 * p;
  if (r.kind === "runs") return p + r.run;
  return p + r.values.length;
}

export const beadKey = (b: Bead) => `${b.shape}/${b.color}/${b.size}/${b.dot ? 1 : 0}`;
export const sameBead = (a: Bead, b: Bead) => beadKey(a) === beadKey(b);

export function describeBead(b: Bead): string {
  return `${SIZE_NAMES[b.size]} ${b.color} ${b.shape}${b.dot ? " with a dot" : ""}`;
}

/* ---------- Rules in words ---------- */

const NAMES: Record<Feature, string> = {
  shape: "shape",
  color: "colour",
  size: "size",
  dot: "dot",
};
const word = (f: Feature, v: Value): string =>
  f === "size" ? SIZE_NAMES[v as BeadSize] : f === "dot" ? (v ? "dot" : "no dot") : String(v);
/** "every black figure", "every star". */
const every = (f: Feature, v: Value) =>
  f === "shape"
    ? `every ${v}`
    : f === "dot"
      ? `every figure ${v ? "with" : "without"} a dot`
      : `every ${word(f, v)} figure`;
/** "is black", "has a dot". */
const is = (f: Feature, v: Value) =>
  f === "shape" ? `is a ${v}` : f === "dot" ? (v ? "has a dot" : "has none") : `is ${word(f, v)}`;
const times = (n: number) => (n === 1 ? "once" : n === 2 ? "twice" : `${n} times`);

function describe(f: Feature, r: Rule): string | null {
  const The = `The ${NAMES[f]}`;
  const list = (vs: Value[]) => vs.map((v) => word(f, v)).join(", ");
  switch (r.kind) {
    case "same":
      if (f === "dot") return r.value ? "Every figure has a dot." : null;
      return `Every figure ${is(f, r.value)}.`;
    case "cycle":
      return `${The} repeats every ${r.values.length} figures: ${list(r.values)}, then the same again.`;
    case "runs":
      return `${The} comes in runs of ${r.run}: ${list(period(r)!)}, then the same again.`;
    case "bounce":
      return `${The} goes from ${word(f, r.values[0])} to ${word(
        f,
        r.values[r.values.length - 1],
      )} and back: ${list(period(r)!)}, then the same again.`;
    case "growing":
      return `${The}: ${word(f, r.base)} ${times(r.start)}, then ${word(f, r.mark)}; ${word(
        f,
        r.base,
      )} ${times(r.start + 1)}, then ${word(f, r.mark)}; and so on, each run of ${word(
        f,
        r.base,
      )} one longer than the last.`;
    case "follows":
      return `${The} goes with the ${NAMES[r.leader]}: ${r.pairs
        .map(([l, v]) => `${every(r.leader, l)} ${is(f, v)}`)
        .join(", ")}.`;
  }
}

export function describeRules(rules: Rules): string[] {
  // A feature that goes with another comes after it, and the ones that never change last.
  const rank = (f: Feature) =>
    (({ same: 2, follows: 1 }) as Partial<Record<RuleKind, number>>)[rules[f].kind] ?? 0;
  return [...FEATURES]
    .sort((a, b) => rank(a) - rank(b))
    .flatMap((f) => describe(f, rules[f]) ?? []);
}

/* ---------- Making rules ---------- */

/** A cycle of `length` of two or three of the values, each used, not a shorter cycle repeated. */
function makeCycle(rng: Rng, pool: readonly Value[], length: number): Value[] {
  const kinds = Math.min(pool.length, length, length >= 4 && rng() < 0.4 ? 3 : 2);
  const values = shuffle(rng, pool).slice(0, kinds);
  for (;;) {
    const cycle = shuffle(
      rng,
      Array.from({ length }, (_, i) => (i < kinds ? values[i] : pick(rng, values))),
    );
    if (!hasShorterPeriod(cycle)) return cycle;
  }
}

type Kind = Exclude<RuleKind, "same">;

/** What a level asks for: how many features change, by which kinds of rule, and the sizes. */
type Spec = {
  changing: [number, number];
  /** Kinds with their weights. */
  kinds: [Kind, number][];
  cycleLengths: number[];
  runLengths: number[];
  /** How many values runs and there-and-back rules go through. */
  valueCounts: number[];
  growingStart: number[];
  /** Whether two changing features must differ in their rule or its length. */
  mixed: boolean;
  blanks: (rng: Rng) => number;
  perRow: number[];
};

const SPECS: Record<SerpentineLevel, Spec> = {
  1: {
    changing: [1, 1],
    kinds: [
      ["cycle", 5],
      ["runs", 3],
      ["bounce", 2],
    ],
    cycleLengths: [2, 3],
    runLengths: [2],
    valueCounts: [2, 3],
    growingStart: [1],
    mixed: false,
    blanks: () => 1,
    perRow: [5],
  },
  2: {
    changing: [2, 2],
    kinds: [
      ["cycle", 5],
      ["runs", 3],
      ["bounce", 2],
      ["growing", 1],
      ["follows", 2],
    ],
    cycleLengths: [2, 3, 4],
    runLengths: [2],
    valueCounts: [2, 3],
    growingStart: [1],
    mixed: false,
    blanks: (rng) => (rng() < 0.5 ? 1 : 2),
    perRow: [5, 6],
  },
  3: {
    changing: [2, 3],
    kinds: [
      ["cycle", 5],
      ["runs", 3],
      ["bounce", 2],
      ["growing", 2],
      ["follows", 2],
    ],
    cycleLengths: [3, 4, 5],
    runLengths: [2, 3],
    valueCounts: [2, 3],
    growingStart: [1, 2],
    mixed: true,
    blanks: () => 2,
    perRow: [5, 6],
  },
  4: {
    changing: [3, 4],
    kinds: [
      ["cycle", 5],
      ["runs", 3],
      ["bounce", 2],
      ["growing", 2],
      ["follows", 3],
    ],
    cycleLengths: [3, 4, 5, 6],
    runLengths: [2, 3],
    valueCounts: [2, 3, 4],
    growingStart: [1, 2],
    mixed: true,
    blanks: () => 2,
    perRow: [6],
  },
};

function weighted<T>(rng: Rng, items: [T, number][]): T {
  let x = rng() * items.reduce((s, [, w]) => s + w, 0);
  for (const [item, w] of items) {
    x -= w;
    if (x < 0) return item;
  }
  return items[items.length - 1][0];
}

/** A rule of the kind for the feature; null when the kind doesn't fit it. */
function makeRule(rng: Rng, spec: Spec, kind: Kind, f: Feature, leaders: Feature[]): Rule | null {
  const pool = POOLS[f];
  switch (kind) {
    case "cycle":
      return { kind, values: makeCycle(rng, pool, pick(rng, spec.cycleLengths)) };
    case "runs": {
      const n = Math.min(pool.length, pick(rng, spec.valueCounts));
      return { kind, values: shuffle(rng, pool).slice(0, n), run: pick(rng, spec.runLengths) };
    }
    case "bounce": {
      // Two values there and back is just a cycle of two.
      const n = Math.min(pool.length, Math.max(3, pick(rng, spec.valueCounts)));
      if (n < 3) return null;
      // Sizes go in order, small to large or back; other values in any order.
      const values =
        f === "size" ? (rng() < 0.5 ? [0, 1, 2] : [2, 1, 0]) : shuffle(rng, pool).slice(0, n);
      return { kind, values: values as Value[] };
    }
    case "growing": {
      const [base, mark] = shuffle(rng, pool);
      return { kind, base, mark, start: pick(rng, spec.growingStart) };
    }
    case "follows": {
      if (leaders.length === 0) return null;
      return { kind, leader: pick(rng, leaders), pairs: [] };
    }
  }
}

/** The values a feature takes over the first `count` figures, in order of first use. */
function valuesUsed(rules: Rules, f: Feature, count: number): Value[] {
  const seen: Value[] = [];
  for (let i = 0; i < count; i++) {
    const v = valueAt(rules, f, i);
    if (!seen.includes(v)) seen.push(v);
  }
  return seen;
}

/** Fills in what a following feature does for each of its leader's values, two of them at least. */
function pairUp(rng: Rng, rules: Rules, f: Feature, count: number) {
  const r = rules[f];
  if (r.kind !== "follows") return;
  const leaderValues = valuesUsed(rules, r.leader, count);
  const pool = POOLS[f];
  for (;;) {
    const mine = shuffle(rng, pool).slice(0, Math.min(pool.length, leaderValues.length));
    const pairs = leaderValues.map((l, i) => [l, i < mine.length ? mine[i] : pick(rng, mine)]);
    if (new Set(pairs.map(([, v]) => v)).size >= 2) {
      r.pairs = pairs as [Value, Value][];
      return;
    }
  }
}

const signature = (r: Rule) => `${r.kind}:${period(r)?.length ?? 0}`;

function makeRules(rng: Rng, level: SerpentineLevel): Rules {
  const spec = SPECS[level];
  for (;;) {
    const changing = between(rng, spec.changing[0], spec.changing[1]);
    // The dot is the subtlest feature: it changes only from the medium level on.
    const candidates = level === 1 ? (["shape", "color", "size"] as Feature[]) : FEATURES;
    const moving = shuffle(rng, candidates).slice(0, changing);
    const rules: Rules = {
      shape: { kind: "same", value: pick(rng, BEAD_SHAPES) },
      color: { kind: "same", value: pick(rng, BEAD_COLORS) },
      size: { kind: "same", value: pick(rng, [1, 2] as BeadSize[]) },
      dot: { kind: "same", value: rng() < 0.2 },
    };
    // Features that follow another are made last, once their leaders are.
    const kinds = moving.map((f) => [f, weighted(rng, spec.kinds)] as const);
    const order = [...kinds].sort(
      ([, a], [, b]) => Number(a === "follows") - Number(b === "follows"),
    );
    const leaders: Feature[] = [];
    for (const [f, kind] of order) {
      const rule =
        makeRule(rng, spec, kind, f, leaders) ?? makeRule(rng, spec, "cycle", f, leaders)!;
      rules[f] = rule;
      if (rule.kind !== "follows") leaders.push(f);
    }
    // Far enough along that a leader has shown every value it will ever take.
    for (const f of moving) pairUp(rng, rules, f, 120);
    const changingRules = moving.map((f) => rules[f]).filter((r) => r.kind !== "follows");
    if (spec.mixed && changingRules.length >= 2 && new Set(changingRules.map(signature)).size < 2)
      continue;
    return rules;
  }
}

/* ---------- The puzzle ---------- */

/** Up to 8 choices: the missing figures, and figures one feature away from them or seen in the row. */
function makeOptions(rng: Rng, shown: Bead[], missing: Bead[]): Bead[] {
  const answers = missing.filter((b, i) => missing.findIndex((m) => sameBead(m, b)) === i);
  const all = [...shown, ...missing];
  const near: Bead[] = [];
  const far: Bead[] = [];
  for (const b of answers) {
    for (const f of FEATURES) {
      const used = new Set(all.map((x) => x[f]));
      for (const v of POOLS[f]) {
        if (v === b[f]) continue;
        const variant = { ...b, [f]: v } as Bead;
        // A value the row uses makes a choice that looks right at a glance.
        (used.has(v) ? near : far).push(variant);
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

export function makeSerpentine(rng: Rng, level: SerpentineLevel): SerpentinePuzzle {
  const spec = SPECS[level];
  const rules = makeRules(rng, level);
  const blanks = spec.blanks(rng);
  const perRow = pick(rng, spec.perRow);
  // Every rule is seen in full before the gap, and the gap stays on the last line.
  const needed = Math.max(...FEATURES.map((f) => figuresNeeded(rules[f])));
  let rows = 3;
  const lastShown = between(rng, 1, perRow - blanks);
  while ((rows - 1) * perRow + lastShown < needed + 1) rows++;
  if (level === 4 && rng() < 0.3) rows++;
  const shownCount = (rows - 1) * perRow + lastShown;

  const shown = Array.from({ length: shownCount }, (_, i) => beadAt(rules, i));
  const missing = Array.from({ length: blanks }, (_, i) => beadAt(rules, shownCount + i));
  const options = makeOptions(rng, shown, missing);
  return {
    level,
    rules,
    perRow,
    shown,
    missing,
    options,
    answer: missing.map((m) => options.findIndex((o) => sameBead(o, m))),
    explanation: describeRules(rules),
  };
}

/** How many puzzles of each level a test of `count` has: a fifth easy, a fifth hardest. */
export function levelPlan(count: number): SerpentineLevel[] {
  const easy = Math.round(count * 0.2);
  const hardest = Math.round(count * 0.2);
  const medium = Math.round((count - easy - hardest) / 2);
  const hard = count - easy - hardest - medium;
  return [
    ...Array<SerpentineLevel>(easy).fill(1),
    ...Array<SerpentineLevel>(medium).fill(2),
    ...Array<SerpentineLevel>(hard).fill(3),
    ...Array<SerpentineLevel>(hardest).fill(4),
  ];
}

/** A test of `count` puzzles, easiest first, no two alike. */
export function makeSerpentineTest(seed: number, count: number = SERPENTINE_DEFAULT_LENGTH) {
  const rng = makeRng(seed);
  const seen = new Set<string>();
  return levelPlan(count).map((level) => {
    for (;;) {
      const p = makeSerpentine(rng, level);
      const key = [...p.shown, ...p.missing].map(beadKey).join("|");
      if (seen.has(key)) continue;
      seen.add(key);
      return p;
    }
  });
}
