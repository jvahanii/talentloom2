/**
 * Questions for the cognitive ability practice test at /aptitude/cognitive,
 * made in the format of the Predictive Index (PI) Cognitive Assessment: 50
 * multiple-choice questions on verbal, numerical and abstract reasoning in a
 * mixed order, with 12 minutes for as many as you can. The questions are
 * Talentloom's own, made here with a seeded random generator, so every test is
 * new. Nothing is taken from the real assessment.
 */
import { makeSeries } from "./numberSeries";
import { makeRng, type Rng } from "./reasoningTest";

export type Area = "verbal" | "numerical" | "abstract";
export const AREAS: Area[] = ["verbal", "numerical", "abstract"];
export const AREA_NAMES: Record<Area, string> = {
  verbal: "Verbal",
  numerical: "Numerical",
  abstract: "Abstract",
};

export type Kind =
  | "antonym"
  | "analogy"
  | "syllogism"
  | "series"
  | "word-problem"
  | "largest"
  | "letters"
  | "arrows"
  | "odd-one-out";

export type CognitiveItem = {
  area: Area;
  kind: Kind;
  /** The question in words. */
  question: string;
  /** Things in a row the question is about (numbers, letters, arrows), if any. */
  row?: string[];
  /** Statements to reason from, one a line, if any. */
  premises?: string[];
  options: string[];
  answer: number;
  explanation: string[];
};

export const COGNITIVE_LENGTH = 50;
export const COGNITIVE_MINUTES = 12;

const int = (rng: Rng, lo: number, hi: number) => lo + Math.floor(rng() * (hi - lo + 1));
const pick = <T>(rng: Rng, xs: readonly T[]): T => xs[Math.floor(rng() * xs.length)];
function shuffle<T>(rng: Rng, xs: readonly T[]): T[] {
  const out = [...xs];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** The right answer and the wrong ones, shuffled. */
function choices(rng: Rng, right: string, wrong: string[]): { options: string[]; answer: number } {
  const options = shuffle(rng, [right, ...wrong]);
  return { options, answer: options.indexOf(right) };
}

/** Wrong numbers near the right one, all different and not negative. */
function nearNumbers(rng: Rng, right: number, count: number, spread: number[]): number[] {
  const out: number[] = [];
  for (const d of shuffle(rng, spread)) {
    const n = right + d;
    // A whole-number answer gets whole-number wrong ones, so none gives itself away.
    const whole = !Number.isInteger(right) || Number.isInteger(n);
    if (whole && n !== right && n >= 0 && !out.includes(n)) out.push(n);
    if (out.length === count) return out;
  }
  for (let d = 1; out.length < count; d++)
    for (const n of [right + d, right - d])
      if (n >= 0 && n !== right && !out.includes(n) && out.length < count) out.push(n);
  return out;
}

const money = (n: number) => (Number.isInteger(n) ? `${n} €` : `${n.toFixed(2)} €`);

/* ---------- Verbal ---------- */

/** A word, its opposite, and wrong choices, one of them a word that means the same. */
const ANTONYMS: [string, string, string[]][] = [
  ["Expand", "Shrink", ["Grow", "Stretch", "Move", "Open"]],
  ["Scarce", "Plentiful", ["Rare", "Small", "Costly", "Hidden"]],
  ["Temporary", "Permanent", ["Brief", "Modern", "Partial", "Sudden"]],
  ["Reluctant", "Eager", ["Unwilling", "Slow", "Polite", "Quiet"]],
  ["Vague", "Precise", ["Unclear", "Loud", "Quick", "Simple"]],
  ["Generous", "Stingy", ["Giving", "Wealthy", "Kind", "Proud"]],
  ["Conceal", "Reveal", ["Hide", "Protect", "Forget", "Wrap"]],
  ["Ancient", "Modern", ["Old", "Famous", "Broken", "Large"]],
  ["Rigid", "Flexible", ["Stiff", "Strong", "Narrow", "Heavy"]],
  ["Optimistic", "Pessimistic", ["Hopeful", "Realistic", "Cheerful", "Careful"]],
  ["Accept", "Refuse", ["Receive", "Allow", "Choose", "Expect"]],
  ["Transparent", "Opaque", ["Clear", "Thin", "Bright", "Glassy"]],
  ["Frequent", "Rare", ["Common", "Regular", "Quick", "Recent"]],
  ["Humble", "Arrogant", ["Modest", "Poor", "Shy", "Gentle"]],
  ["Increase", "Reduce", ["Raise", "Repeat", "Measure", "Keep"]],
  ["Simple", "Complex", ["Easy", "Plain", "Short", "Pure"]],
  ["Praise", "Criticise", ["Applaud", "Ignore", "Reward", "Describe"]],
  ["Voluntary", "Compulsory", ["Optional", "Unpaid", "Free", "Willing"]],
  ["Fragile", "Sturdy", ["Delicate", "Light", "Small", "Thin"]],
  ["External", "Internal", ["Outer", "Foreign", "Upper", "Remote"]],
  ["Advance", "Retreat", ["Progress", "Attack", "Wait", "Arrive"]],
  ["Abundant", "Sparse", ["Plenty", "Rich", "Wide", "Huge"]],
  ["Calm", "Agitated", ["Peaceful", "Tired", "Silent", "Slow"]],
  ["Approve", "Reject", ["Accept", "Review", "Sign", "Decide"]],
  ["Obscure", "Well-known", ["Unclear", "Distant", "Strange", "Dark"]],
  ["Profit", "Loss", ["Gain", "Price", "Income", "Cost"]],
  ["Benefit", "Harm", ["Advantage", "Cost", "Effort", "Change"]],
  ["Shallow", "Deep", ["Flat", "Narrow", "Thin", "Low"]],
];

function antonym(rng: Rng, used: Set<string>): CognitiveItem {
  const pool = ANTONYMS.filter(([w]) => !used.has(w));
  const [word, opposite, wrong] = pick(rng, pool.length ? pool : ANTONYMS);
  used.add(word);
  // The first wrong word always means the same as the word: a common trap.
  const w = [wrong[0], ...shuffle(rng, wrong.slice(1)).slice(0, 3)];
  return {
    area: "verbal",
    kind: "antonym",
    question: `Which word means the opposite of ${word.toUpperCase()}?`,
    ...choices(rng, opposite, w),
    explanation: [
      `${opposite} is the opposite of ${word.toLowerCase()}.`,
      `${wrong[0]} means about the same as ${word.toLowerCase()}, not the opposite.`,
    ],
  };
}

/** A is to B as C is to D, wrong choices for D, and why. */
const ANALOGIES: [string, string, string, string, string[], string][] = [
  [
    "Hand",
    "Glove",
    "Foot",
    "Sock",
    ["Leg", "Toe", "Walk", "Hat"],
    "A glove covers a hand; a sock covers a foot.",
  ],
  [
    "Bird",
    "Flock",
    "Wolf",
    "Pack",
    ["Den", "Forest", "Howl", "Hunter"],
    "Birds gather in a flock; wolves in a pack.",
  ],
  [
    "Author",
    "Book",
    "Composer",
    "Symphony",
    ["Orchestra", "Piano", "Concert", "Melodic"],
    "An author writes a book; a composer writes a symphony.",
  ],
  [
    "Thermometer",
    "Temperature",
    "Scale",
    "Weight",
    ["Kitchen", "Size", "Number", "Balance"],
    "A thermometer measures temperature; a scale measures weight.",
  ],
  [
    "Seed",
    "Tree",
    "Egg",
    "Bird",
    ["Nest", "Shell", "Yolk", "Feather"],
    "A seed grows into a tree; an egg hatches into a bird.",
  ],
  [
    "Doctor",
    "Hospital",
    "Teacher",
    "School",
    ["Student", "Lesson", "Book", "Desk"],
    "A doctor works in a hospital; a teacher in a school.",
  ],
  [
    "Hungry",
    "Eat",
    "Tired",
    "Sleep",
    ["Bed", "Yawn", "Night", "Work"],
    "Hungry people eat; tired people sleep.",
  ],
  [
    "Page",
    "Book",
    "Brick",
    "Wall",
    ["Clay", "House", "Builder", "Heavy"],
    "A book is made of pages; a wall of bricks.",
  ],
  [
    "Cold",
    "Freeze",
    "Hot",
    "Boil",
    ["Warm", "Fire", "Steam", "Summer"],
    "Very cold water freezes; very hot water boils.",
  ],
  [
    "Pen",
    "Write",
    "Knife",
    "Cut",
    ["Sharp", "Fork", "Kitchen", "Blade"],
    "A pen is used to write; a knife to cut.",
  ],
  [
    "Minute",
    "Hour",
    "Month",
    "Year",
    ["Week", "Day", "Calendar", "Time"],
    "Sixty minutes make an hour; twelve months make a year.",
  ],
  [
    "Island",
    "Water",
    "Oasis",
    "Desert",
    ["Palm", "Sand", "Camel", "Well"],
    "An island is surrounded by water; an oasis by desert.",
  ],
  [
    "Lock",
    "Key",
    "Question",
    "Answer",
    ["Ask", "Test", "Door", "Puzzle"],
    "A key opens a lock; an answer resolves a question.",
  ],
  [
    "Painter",
    "Brush",
    "Surgeon",
    "Scalpel",
    ["Patient", "Hospital", "Nurse", "Operation"],
    "A painter's tool is the brush; a surgeon's is the scalpel.",
  ],
  [
    "Drought",
    "Rain",
    "Famine",
    "Food",
    ["Hunger", "Farm", "Water", "Poverty"],
    "A drought is a lack of rain; a famine is a lack of food.",
  ],
  [
    "Chapter",
    "Novel",
    "Scene",
    "Play",
    ["Actor", "Stage", "Script", "Theatre"],
    "A chapter is part of a novel; a scene is part of a play.",
  ],
  [
    "Quiet",
    "Silent",
    "Warm",
    "Hot",
    ["Cold", "Cool", "Sunny", "Mild"],
    "Silent is the extreme of quiet; hot is the extreme of warm.",
  ],
  [
    "Ear",
    "Hear",
    "Nose",
    "Smell",
    ["Face", "Breathe", "Flower", "Sneeze"],
    "We hear with ears and smell with noses.",
  ],
  [
    "Captain",
    "Ship",
    "Pilot",
    "Aircraft",
    ["Airport", "Passenger", "Sky", "Wing"],
    "A captain is in command of a ship; a pilot of an aircraft.",
  ],
  [
    "Library",
    "Books",
    "Museum",
    "Exhibits",
    ["Visitors", "Tickets", "History", "Guards"],
    "A library holds books; a museum holds exhibits.",
  ],
  [
    "Spark",
    "Fire",
    "Rumour",
    "Scandal",
    ["Gossip", "News", "Secret", "Whisper"],
    "A small spark can grow into a fire; a rumour into a scandal.",
  ],
  [
    "Apprentice",
    "Master",
    "Novice",
    "Expert",
    ["Beginner", "Teacher", "Student", "Amateur"],
    "An apprentice grows into a master; a novice into an expert.",
  ],
];

function analogy(rng: Rng, used: Set<string>): CognitiveItem {
  const pool = ANALOGIES.filter(([a]) => !used.has(a));
  const [a, b, c, d, wrong, why] = pick(rng, pool.length ? pool : ANALOGIES);
  used.add(a);
  return {
    area: "verbal",
    kind: "analogy",
    question: `${a.toUpperCase()} is to ${b.toUpperCase()} as ${c.toUpperCase()} is to …`,
    ...choices(rng, d, shuffle(rng, wrong).slice(0, 4)),
    explanation: [why],
  };
}

/** Made-up words, so only the logic counts, not what you know of the world. */
const NONSENSE = [
  "blems",
  "drats",
  "flins",
  "glorps",
  "kemps",
  "plaks",
  "snoots",
  "trims",
  "vosks",
  "zibs",
  "morns",
  "wugs",
];

const VERDICTS = ["True", "False", "Cannot tell"];

/** Premises with a conclusion that is true, false or can't be told from them. */
const SYLLOGISMS: {
  make: (a: string, b: string, c: string) => { premises: string[]; claim: string };
  verdict: 0 | 1 | 2;
  why: (a: string, b: string, c: string) => string;
}[] = [
  {
    make: (a, b, c) => ({
      premises: [`All ${a} are ${b}.`, `All ${b} are ${c}.`],
      claim: `All ${a} are ${c}.`,
    }),
    verdict: 0,
    why: (a, b, c) => `All ${a} are ${b}, and all ${b} are ${c}, so all ${a} are ${c} too.`,
  },
  {
    make: (a, b, c) => ({
      premises: [`All ${a} are ${b}.`, `Some ${b} are ${c}.`],
      claim: `Some ${a} are ${c}.`,
    }),
    verdict: 2,
    why: (a, b, c) => `The ${b} that are ${c} may or may not include any ${a}.`,
  },
  {
    make: (a, b, c) => ({
      premises: [`No ${a} are ${b}.`, `All ${c} are ${a}.`],
      claim: `No ${c} are ${b}.`,
    }),
    verdict: 0,
    why: (a, b, c) => `All ${c} are ${a}, and no ${a} are ${b}, so no ${c} can be ${b}.`,
  },
  {
    make: (a, b) => ({ premises: [`All ${a} are ${b}.`], claim: `All ${b} are ${a}.` }),
    verdict: 2,
    why: (a, b) => `All ${a} being ${b} doesn't mean there are no other ${b}.`,
  },
  {
    make: (a, b, c) => ({
      premises: [`All ${a} are ${b}.`, `No ${b} are ${c}.`],
      claim: `Some ${a} are ${c}.`,
    }),
    verdict: 1,
    why: (a, b, c) => `All ${a} are ${b}, and no ${b} are ${c}, so no ${a} can be ${c}.`,
  },
  {
    make: (a, b, c) => ({
      premises: [`Some ${a} are ${b}.`, `All ${b} are ${c}.`],
      claim: `Some ${a} are ${c}.`,
    }),
    verdict: 0,
    why: (a, b, c) => `The ${a} that are ${b} are also ${c}, so some ${a} are ${c}.`,
  },
  {
    make: (a, b, c) => ({
      premises: [`Some ${a} are ${b}.`, `Some ${b} are ${c}.`],
      claim: `Some ${a} are ${c}.`,
    }),
    verdict: 2,
    why: (a, b, c) =>
      `The ${b} that are ${a} and the ${b} that are ${c} may be different ones, so nothing follows.`,
  },
  {
    make: (a, b, c) => ({
      premises: [`No ${a} are ${b}.`, `All ${b} are ${c}.`],
      claim: `No ${a} are ${c}.`,
    }),
    verdict: 2,
    why: (a, b, c) => `There may be ${c} that aren't ${b}, and some ${a} could be among them.`,
  },
];

function syllogism(rng: Rng): CognitiveItem {
  const [a, b, c] = shuffle(rng, NONSENSE);
  const s = pick(rng, SYLLOGISMS);
  const { premises, claim } = s.make(a, b, c);
  return {
    area: "verbal",
    kind: "syllogism",
    premises,
    question: `If the statements above are true, is this true, false, or can't you tell? “${claim}”`,
    options: VERDICTS,
    answer: s.verdict,
    explanation: [`${VERDICTS[s.verdict]}. ${s.why(a, b, c)}`],
  };
}

/* ---------- Numerical ---------- */

function series(rng: Rng): CognitiveItem {
  const s = makeSeries(rng, pick(rng, [1, 2, 2, 3] as const));
  // Five choices, as in the rest of the test.
  const wrong = s.options
    .filter((_, i) => i !== s.answer)
    .slice(0, 4)
    .map((o) => String(o[0]));
  return {
    area: "numerical",
    kind: "series",
    question: "Which number comes next?",
    row: s.shown.map(String),
    ...choices(rng, String(s.options[s.answer][0]), wrong),
    explanation: s.rule,
  };
}

const WORD_PROBLEMS: ((rng: Rng) => {
  question: string;
  right: number;
  why: string[];
  spread: number[];
  unit?: (n: number) => string;
})[] = [
  (rng) => {
    const price = int(rng, 4, 30) * 10;
    const off = pick(rng, [10, 15, 20, 25, 30, 40]);
    const right = (price * (100 - off)) / 100;
    return {
      question: `A jacket costs ${price} €. It is on sale at ${off} % off. What does it cost now?`,
      right,
      why: [
        `${off} % of ${price} € is ${(price * off) / 100} €.`,
        `${price} € − ${(price * off) / 100} € = ${right} €.`,
      ],
      spread: [(price * off) / 100 - right + price - right, -10, 10, (price * off) / 100, 5, -5],
      unit: money,
    };
  },
  (rng) => {
    const km = int(rng, 2, 9) * 30;
    const h = pick(rng, [2, 3]);
    const later = pick(
      rng,
      [4, 5, 6].filter((x) => x !== h),
    );
    const right = (km / h) * later;
    return {
      question: `A train travels ${km} km in ${h} hours. At the same speed, how far does it travel in ${later} hours?`,
      right,
      why: [`${km} km ÷ ${h} = ${km / h} km an hour.`, `${km / h} × ${later} = ${right} km.`],
      spread: [-km / h, km / h, km - right + km, 10, -10],
      unit: (n) => `${n} km`,
    };
  },
  (rng) => {
    const a = int(rng, 2, 5);
    const b = int(rng, 1, 4);
    const first = a * int(rng, 2, 6);
    const right = (first / a) * b;
    return {
      question: `A paint is mixed from blue and white in the ratio ${a} : ${b}. How many litres of white go with ${first} litres of blue?`,
      right,
      why: [
        `One part is ${first} ÷ ${a} = ${first / a} litres.`,
        `White is ${b} parts: ${b} × ${first / a} = ${right} litres.`,
      ],
      spread: [first - right, 1, -1, 2, b, a],
      unit: (n) => `${n} l`,
    };
  },
  (rng) => {
    const xs = Array.from({ length: 4 }, () => int(rng, 2, 30));
    const sum = xs.reduce((s, x) => s + x, 0);
    const pad = (4 - (sum % 4)) % 4;
    xs[0] += pad;
    const right = (sum + pad) / 4;
    return {
      question: `What is the average of ${xs.join(", ")}?`,
      right,
      why: [`${xs.join(" + ")} = ${sum + pad}.`, `${sum + pad} ÷ 4 = ${right}.`],
      spread: [1, -1, 2, -2, 4],
    };
  },
  (rng) => {
    const pages = pick(rng, [6, 8, 10, 12]);
    const min = pick(rng, [3, 4, 5]);
    const more = pages * int(rng, 3, 6);
    const right = (more / pages) * min;
    return {
      question: `A printer prints ${pages} pages in ${min} minutes. How many minutes does it take to print ${more} pages?`,
      right,
      why: [
        `${more} pages is ${more / pages} times ${pages} pages.`,
        `${more / pages} × ${min} minutes = ${right} minutes.`,
      ],
      spread: [min, -min, 1, -1, more / pages],
      unit: (n) => `${n} min`,
    };
  },
  (rng) => {
    const workers = pick(rng, [2, 3, 4, 6]);
    const days = pick(rng, [6, 8, 12]);
    const now = pick(
      rng,
      [2, 3, 4, 6, 8, 12].filter((w) => w !== workers && (workers * days) % w === 0),
    );
    const right = (workers * days) / now;
    return {
      question: `${workers} people paint a fence in ${days} days. How many days would ${now} people take, working at the same pace?`,
      right,
      why: [
        `The work is ${workers} × ${days} = ${workers * days} person-days.`,
        `${workers * days} ÷ ${now} = ${right} days.`,
      ],
      spread: [(days * now) / workers - right, 1, -1, 2, -2],
      unit: (n) => `${n} days`,
    };
  },
  (rng) => {
    const base = int(rng, 2, 9) * 20;
    const up = pick(rng, [10, 20, 25, 50]);
    const right = (base * (100 + up)) / 100;
    return {
      question: `A team had ${base} customers last year and ${up} % more this year. How many customers does it have this year?`,
      right,
      why: [
        `${up} % of ${base} is ${(base * up) / 100}.`,
        `${base} + ${(base * up) / 100} = ${right}.`,
      ],
      spread: [base + up - right, -(base * up) / 100, 10, -10, 5],
    };
  },
];

function wordProblem(rng: Rng): CognitiveItem {
  const p = pick(rng, WORD_PROBLEMS)(rng);
  const show = p.unit ?? String;
  const wrong = nearNumbers(rng, p.right, 4, p.spread).map(show);
  return {
    area: "numerical",
    kind: "word-problem",
    question: p.question,
    ...choices(rng, show(p.right), wrong),
    explanation: p.why,
  };
}

/** Which of five values written as fractions, decimals and percentages is largest. */
function largest(rng: Rng): CognitiveItem {
  const fractions: [number, number][] = [
    [1, 2],
    [2, 3],
    [3, 4],
    [3, 5],
    [4, 5],
    [5, 8],
    [7, 10],
    [5, 6],
    [3, 8],
    [2, 5],
    [7, 8],
    [4, 7],
    [5, 9],
  ];
  const forms = (v: number): string[] => [
    `${Math.round(v * 1000) / 1000}`.replace(/^0/, "0"),
    `${Math.round(v * 1000) / 10} %`,
  ];
  for (;;) {
    const picks = shuffle(rng, fractions).slice(0, 5);
    const values = picks.map(([n, d]) => n / d);
    const max = Math.max(...values);
    // The largest must stand clear of the next one.
    const sorted = [...values].sort((x, y) => y - x);
    if (sorted[0] - sorted[1] < 0.02) continue;
    const shown = picks.map(([n, d], i) =>
      i % 3 === 0 ? `${n}/${d}` : pick(rng, forms(n / d)).replace(/\.(\d{3})\d*/, ".$1"),
    );
    const right = shown[values.indexOf(max)];
    const options = shuffle(rng, shown);
    return {
      area: "numerical",
      kind: "largest",
      question: "Which of these is the largest?",
      options,
      answer: options.indexOf(right),
      explanation: [
        `As decimals: ${picks.map(([n, d], i) => `${shown[i]} = ${(n / d).toFixed(3)}`).join(", ")}.`,
        `The largest is ${right}.`,
      ],
    };
  }
}

/* ---------- Abstract ---------- */

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

function letters(rng: Rng): CognitiveItem {
  const alternate = rng() < 0.4;
  const a = int(rng, 1, 3);
  const b = alternate ? int(rng, 1, 3) : a;
  const steps = Array.from({ length: 5 }, (_, i) => (i % 2 === 0 ? a : b));
  const maxStart = 25 - steps.reduce((s, x) => s + x, 0);
  let at = int(rng, 0, Math.max(0, maxStart));
  const row = [ALPHABET[at]];
  for (let i = 0; i < 4; i++) row.push(ALPHABET[(at += steps[i])]);
  const right = ALPHABET[at + steps[4]];
  const near = [-4, -3, -2, -1, 1, 2, 3, 4]
    .map((d) => ALPHABET[at + steps[4] + d])
    .filter((l) => l && l !== right);
  return {
    area: "abstract",
    kind: "letters",
    question: "Which letter comes next?",
    row,
    ...choices(rng, right, shuffle(rng, near).slice(0, 4)),
    explanation: [
      alternate && a !== b
        ? `The letters skip forward ${a} and ${b} places in turn.`
        : `Each letter is ${a} place${a === 1 ? "" : "s"} on from the one before in the alphabet.`,
      `So the next letter is ${right}.`,
    ],
  };
}

/** Arrows clockwise from up, an eighth of a turn apart. */
const ARROWS = ["↑", "↗", "→", "↘", "↓", "↙", "←", "↖"];

function arrows(rng: Rng): CognitiveItem {
  const step = pick(rng, [1, 2, 3, -1, -2, -3]);
  const start = int(rng, 0, 7);
  const at = (i: number) => ARROWS[(((start + step * i) % 8) + 8) % 8];
  const row = Array.from({ length: 5 }, (_, i) => at(i));
  const right = at(5);
  const wrong = shuffle(
    rng,
    ARROWS.filter((x) => x !== right),
  ).slice(0, 4);
  const turn = `${Math.abs(step) * 45}°`;
  return {
    area: "abstract",
    kind: "arrows",
    question: "Which arrow comes next?",
    row,
    ...choices(rng, right, wrong),
    explanation: [
      `Each arrow turns ${turn} ${step > 0 ? "clockwise" : "anticlockwise"} from the one before.`,
      `So the next arrow points ${right}.`,
    ],
  };
}

/** Number groups that share a property; the odd one out is a number that doesn't. */
const GROUPS: { name: string; has: (n: number) => boolean; make: (rng: Rng) => number }[] = [
  { name: "is a multiple of 7", has: (n) => n % 7 === 0, make: (rng) => 7 * int(rng, 2, 14) },
  { name: "is a multiple of 9", has: (n) => n % 9 === 0, make: (rng) => 9 * int(rng, 2, 11) },
  {
    name: "is a square number",
    has: (n) => Number.isInteger(Math.sqrt(n)),
    make: (rng) => int(rng, 3, 12) ** 2,
  },
  {
    name: "is a prime number",
    has: (n) =>
      n > 1 &&
      Array.from({ length: Math.floor(Math.sqrt(n)) - 1 }, (_, i) => i + 2).every(
        (d) => n % d !== 0,
      ),
    make: (rng) => pick(rng, [11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71]),
  },
  {
    name: "has digits that add up to 10",
    has: (n) => [...String(n)].reduce((s, d) => s + Number(d), 0) === 10,
    make: (rng) => pick(rng, [19, 28, 37, 46, 55, 64, 73, 82, 91, 118, 127]),
  },
];

function oddOneOut(rng: Rng): CognitiveItem {
  for (;;) {
    const g = pick(rng, GROUPS);
    const members = new Set<number>();
    while (members.size < 4) members.add(g.make(rng));
    // The odd one: close in size to the others, but without the property.
    const sample = [...members];
    const odd = pick(rng, sample) + pick(rng, [1, 2, 3, -1, -2, 4]);
    if (g.has(odd) || members.has(odd) || odd < 2) continue;
    const options = shuffle(rng, [...sample.map(String), String(odd)]);
    return {
      area: "abstract",
      kind: "odd-one-out",
      question: "Which number doesn't belong with the others?",
      options,
      answer: options.indexOf(String(odd)),
      explanation: [`Every other number ${g.name}: ${sample.join(", ")}.`, `${odd} doesn't.`],
    };
  }
}

/* ---------- The test ---------- */

/** How many of each kind one test has: 16 verbal, 18 numerical, 16 abstract. */
const PLAN: [Kind, number][] = [
  ["antonym", 6],
  ["analogy", 6],
  ["syllogism", 4],
  ["series", 7],
  ["word-problem", 8],
  ["largest", 3],
  ["letters", 5],
  ["arrows", 5],
  ["odd-one-out", 6],
];

/** A whole test: the question kinds mixed up, a different set every time. */
export function makeCognitiveTest(seed: number): CognitiveItem[] {
  const rng = makeRng(seed);
  const usedAntonyms = new Set<string>();
  const usedAnalogies = new Set<string>();
  const make: Record<Kind, () => CognitiveItem> = {
    antonym: () => antonym(rng, usedAntonyms),
    analogy: () => analogy(rng, usedAnalogies),
    syllogism: () => syllogism(rng),
    series: () => series(rng),
    "word-problem": () => wordProblem(rng),
    largest: () => largest(rng),
    letters: () => letters(rng),
    arrows: () => arrows(rng),
    "odd-one-out": () => oddOneOut(rng),
  };
  const items = PLAN.flatMap(([kind, n]) => Array.from({ length: n }, () => make[kind]()));
  return shuffle(rng, items);
}
