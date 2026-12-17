/**
 * Number series for the practice test at /aptitude/number-series: a row of
 * numbers that follows a rule, and the next number to find from six choices.
 * Series are made here from rules with a seeded random generator, so every
 * test is new.
 */
import { makeRng, type Rng } from "./reasoningTest";

export type SeriesLevel = 1 | 2 | 3 | 4 | 5;
export const SERIES_LEVELS: SeriesLevel[] = [1, 2, 3, 4, 5];
export const SERIES_LEVEL_NAMES: Record<SeriesLevel, string> = {
  1: "Warm-up",
  2: "Basic",
  3: "Hard",
  4: "Harder",
  5: "Expert",
};

export type Series = {
  level: SeriesLevel;
  /** The numbers shown; the next one is the answer. */
  shown: number[];
  options: number[];
  answer: number;
  /** The rule, in words, for the explanation. */
  rule: string[];
};

const int = (rng: Rng, lo: number, hi: number) => lo + Math.floor(rng() * (hi - lo + 1));
const pick = <T>(rng: Rng, xs: readonly T[]): T => xs[Math.floor(rng() * xs.length)];
const list = (xs: (number | string)[]) => xs.join(", ");
const signed = (n: number) => (n >= 0 ? `+${n}` : `−${Math.abs(n)}`);

/** A rule: the whole series (shown numbers and then the answer) and its explanation. */
type Made = { terms: number[]; rule: string[] };

/** Each number is the one before plus a fixed step. */
function arithmetic(rng: Rng, big: boolean): Made {
  const step = (big ? int(rng, 6, 19) : int(rng, 2, 9)) * pick(rng, [1, 1, -1]);
  // A falling series starts high enough to stay above zero.
  const start = step > 0 ? int(rng, 1, 30) : int(rng, -step * 5 + 1, -step * 5 + 60);
  const terms = Array.from({ length: 6 }, (_, i) => start + step * i);
  return {
    terms,
    rule: [
      step > 0
        ? `Each number is ${step} more than the one before.`
        : `Each number is ${-step} less than the one before.`,
    ],
  };
}

/** Each number is the one before times a fixed factor. */
function geometric(rng: Rng): Made {
  const factor = pick(rng, [2, 2, 3]);
  const start = factor === 2 ? int(rng, 1, 6) : int(rng, 1, 3);
  const terms = Array.from({ length: 6 }, (_, i) => start * factor ** i);
  return { terms, rule: [`Each number is the one before times ${factor}.`] };
}

/** The steps between numbers grow by the same amount each time. */
function growingSteps(rng: Rng): Made {
  const first = int(rng, 1, 5);
  const grow = int(rng, 1, 3);
  const start = int(rng, 1, 20);
  const terms = [start];
  const steps: number[] = [];
  for (let i = 0; i < 5; i++) {
    steps.push(first + grow * i);
    terms.push(terms[i] + steps[i]);
  }
  return {
    terms,
    rule: [`The steps between the numbers grow by ${grow} each time: ${list(steps.map(signed))}.`],
  };
}

/** Square numbers, perhaps shifted. */
function squares(rng: Rng): Made {
  const from = int(rng, 1, 6);
  const shift = pick(rng, [0, 0, 1, -1, 2]);
  const terms = Array.from({ length: 6 }, (_, i) => (from + i) ** 2 + shift);
  const base = Array.from({ length: 6 }, (_, i) => `${from + i}×${from + i}`);
  return {
    terms,
    rule: [
      shift === 0
        ? `The numbers are squares: ${base.slice(0, 5).join(", ")} and next ${base[5]}.`
        : `Each number is a square ${signed(shift)}: ${base
            .slice(0, 5)
            .map((b) => `${b} ${signed(shift)}`)
            .join(", ")}.`,
    ],
  };
}

/** Two steps take turns, such as +5 and −2. */
function alternatingSteps(rng: Rng): Made {
  const a = int(rng, 3, 12);
  const b = -int(rng, 1, a - 1);
  const start = int(rng, 1, 30);
  const terms = [start];
  for (let i = 0; i < 6; i++) terms.push(terms[i] + (i % 2 === 0 ? a : b));
  return { terms, rule: [`The steps take turns: ${signed(a)}, then ${signed(b)}.`] };
}

/** Each number is the two before added together. */
function sumOfTwo(rng: Rng): Made {
  const terms = [int(rng, 1, 6), int(rng, 1, 9)];
  while (terms.length < 7) terms.push(terms[terms.length - 1] + terms[terms.length - 2]);
  return { terms, rule: ["Each number is the two before it added together."] };
}

/** Two series woven together: the odd places follow one rule, the even places another. */
function interleaved(rng: Rng, hard: boolean): Made {
  const a0 = int(rng, 1, 20);
  const aStep = int(rng, 2, 9);
  const b0 = int(rng, 30, 60);
  const bStep = hard ? pick(rng, [2]) : -int(rng, 2, 7);
  const terms: number[] = [];
  for (let i = 0; i < 4; i++) {
    terms.push(a0 + aStep * i);
    terms.push(hard ? b0 * bStep ** i : b0 + bStep * i);
  }
  // The seventh number shown is from the first series, so the answer is from the second.
  const shown = terms.slice(0, 7);
  return {
    terms: [...shown, terms[7]],
    rule: [
      "Two series take turns.",
      `The 1st, 3rd, 5th and 7th numbers go ${signed(aStep)} each time.`,
      hard
        ? `The 2nd, 4th and 6th numbers double each time, so the next is ${terms[5]} × 2.`
        : `The 2nd, 4th and 6th numbers go ${signed(bStep)} each time.`,
    ],
  };
}

/** Each number is the one before times a factor, plus or minus a fixed amount. */
function timesPlus(rng: Rng): Made {
  const factor = pick(rng, [2, 3]);
  const add = pick(rng, [1, 2, 3, -1]);
  // From 1, times 2 minus 1 would stay at 1.
  const start = int(rng, add < 0 ? 2 : 1, factor === 2 ? 6 : 3);
  const terms = [start];
  for (let i = 0; i < 5; i++) terms.push(terms[i] * factor + add);
  return { terms, rule: [`Each number is the one before times ${factor}, then ${signed(add)}.`] };
}

/** The steps double each time. */
function doublingSteps(rng: Rng): Made {
  const first = int(rng, 1, 3);
  const start = int(rng, 1, 20);
  const terms = [start];
  const steps: number[] = [];
  for (let i = 0; i < 5; i++) {
    steps.push(first * 2 ** i);
    terms.push(terms[i] + steps[i]);
  }
  return { terms, rule: [`The steps double each time: ${list(steps.map(signed))}.`] };
}

/** Times and plus take turns, such as ×2 and +3. */
function alternatingOps(rng: Rng): Made {
  const factor = pick(rng, [2, 3]);
  const start = int(rng, 2, 6);
  // A minus step takes away less than the multiplying added, so the series keeps growing.
  const add = rng() < 0.5 ? int(rng, 1, 6) : -int(rng, 1, Math.min(6, start * (factor - 1) - 1));
  const terms = [start];
  for (let i = 0; i < 6; i++) terms.push(i % 2 === 0 ? terms[i] * factor : terms[i] + add);
  return { terms, rule: [`The steps take turns: times ${factor}, then ${signed(add)}.`] };
}

/** The steps are themselves a series that grows by multiplying. */
function stepsTimesTwoPlus(rng: Rng): Made {
  // Steps: s, 2s+1, 2(2s+1)+1, …
  let step = int(rng, 1, 3);
  const start = int(rng, 1, 15);
  const terms = [start];
  const steps: number[] = [];
  for (let i = 0; i < 5; i++) {
    steps.push(step);
    terms.push(terms[i] + step);
    step = step * 2 + 1;
  }
  return {
    terms,
    rule: [
      `The steps are ${list(steps.map(signed))}: each step is the one before times 2, plus 1.`,
    ],
  };
}

/** n × (n + 1), the product of two numbers in a row. */
function products(rng: Rng): Made {
  const from = int(rng, 1, 5);
  const terms = Array.from({ length: 6 }, (_, i) => (from + i) * (from + i + 1));
  return {
    terms,
    rule: [
      `Each number is two numbers in a row multiplied: ${Array.from(
        { length: 5 },
        (_, i) => `${from + i}×${from + i + 1}`,
      ).join(", ")}, so next ${from + 5}×${from + 6}.`,
    ],
  };
}

/** Each number is the two before added together, plus a fixed amount. */
function sumOfTwoPlus(rng: Rng): Made {
  const add = pick(rng, [1, 2, -1]);
  const terms = [int(rng, 1, 5), int(rng, 2, 7)];
  while (terms.length < 7) terms.push(terms[terms.length - 1] + terms[terms.length - 2] + add);
  return { terms, rule: [`Each number is the two before it added together, then ${signed(add)}.`] };
}

const RULES: Record<SeriesLevel, ((rng: Rng) => Made)[]> = {
  1: [(r) => arithmetic(r, false), (r) => arithmetic(r, false), geometric],
  2: [(r) => arithmetic(r, true), geometric, growingSteps, alternatingSteps, squares],
  3: [growingSteps, alternatingSteps, sumOfTwo, (r) => interleaved(r, false), squares],
  4: [timesPlus, doublingSteps, alternatingOps, (r) => interleaved(r, true), products],
  5: [stepsTimesTwoPlus, sumOfTwoPlus, alternatingOps, timesPlus, products],
};

/** Wrong choices that look right at a glance: near misses and the answers of simpler rules. */
function distractors(rng: Rng, shown: number[], answer: number): number[] {
  const n = shown.length;
  const last = shown[n - 1];
  const prevStep = last - shown[n - 2];
  const candidates = [
    last + prevStep, // the last step again
    last + (prevStep - (shown[n - 2] - shown[n - 3])) + prevStep, // the steps' change, misread
    answer + 1,
    answer - 1,
    answer + 2,
    answer - 2,
    answer + prevStep,
    answer - prevStep,
    last * 2,
    answer + 10,
    answer - 10,
  ];
  const out: number[] = [];
  for (const c of [...candidates.slice(0, 2), ...shuffle(rng, candidates.slice(2))]) {
    if (c !== answer && !out.includes(c) && (c >= 0 || answer < 0)) out.push(c);
    if (out.length === 5) break;
  }
  for (let d = 3; out.length < 5; d++) {
    for (const c of [answer + d, answer - d]) if (!out.includes(c) && out.length < 5) out.push(c);
  }
  return out;
}

function shuffle<T>(rng: Rng, xs: readonly T[]): T[] {
  const out = [...xs];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** A series of the given level; `make` picks the rule, a random one of the level by default. */
export function makeSeries(
  rng: Rng,
  level: SeriesLevel,
  make: (rng: Rng) => Made = pick(rng, RULES[level]),
): Series {
  const { terms, rule } = make(rng);
  const shown = terms.slice(0, -1);
  const answer = terms[terms.length - 1];
  const options = shuffle(rng, [answer, ...distractors(rng, shown, answer)]);
  return {
    level,
    shown,
    options,
    answer: options.indexOf(answer),
    rule: [...rule, `So the next number is ${answer}.`],
  };
}

export const SERIES_LENGTH = 20;
/** A suggested time limit: about 45 seconds a series. */
export const SERIES_MINUTES = 15;

/**
 * A whole test: four series of each level, easiest first. Within a level the
 * rules take turns, so the same kind of series doesn't come twice in a row,
 * and no series is shown twice.
 */
export function makeSeriesTest(seed: number): Series[] {
  const rng = makeRng(seed);
  const seen = new Set<string>();
  return SERIES_LEVELS.flatMap((level) => {
    const rules = shuffle(rng, RULES[level]);
    return Array.from({ length: SERIES_LENGTH / SERIES_LEVELS.length }, (_, i) => {
      for (let attempt = 0; ; attempt++) {
        const series = makeSeries(rng, level, rules[(i + attempt) % rules.length]);
        const key = series.shown.join(",");
        if (!seen.has(key) || attempt > 20) {
          seen.add(key);
          return series;
        }
      }
    });
  });
}
