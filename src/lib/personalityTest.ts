/**
 * Statements for the personality practice test at /aptitude/personality: six
 * for each of the five broad traits personality tests in hiring usually
 * measure, half of them worded the other way round. The statements are
 * written for Talentloom. There are no right answers, and the scores are not
 * compared with other people.
 */
import { makeRng, type Rng } from "./reasoningTest";

export type Trait =
  "openness" | "conscientiousness" | "extraversion" | "agreeableness" | "stability";

export const TRAITS: {
  id: Trait;
  name: string;
  low: string;
  high: string;
}[] = [
  {
    id: "openness",
    name: "Openness",
    low: "Prefers the familiar and the practical, and tried ways of working.",
    high: "Curious, enjoys new ideas and new ways of doing things.",
  },
  {
    id: "conscientiousness",
    name: "Conscientiousness",
    low: "Flexible and spontaneous, less bound to plans and routines.",
    high: "Organised and dependable, plans ahead and sees things through.",
  },
  {
    id: "extraversion",
    name: "Extraversion",
    low: "Reserved, works well alone and recharges in quiet.",
    high: "Outgoing, gets energy from people and speaks up readily.",
  },
  {
    id: "agreeableness",
    name: "Agreeableness",
    low: "Direct and competitive, ready to challenge others.",
    high: "Cooperative and considerate, looks for common ground.",
  },
  {
    id: "stability",
    name: "Emotional stability",
    low: "Feels pressure and setbacks strongly, notices risks early.",
    high: "Calm under pressure and quick to recover from setbacks.",
  },
];

export type Item = { text: string; trait: Trait; reversed: boolean };

const item =
  (trait: Trait, reversed: boolean) =>
  (text: string): Item => ({ text, trait, reversed });

export const ITEMS: Item[] = [
  ...[
    "I enjoy trying out new ways of doing things.",
    "I like thinking about abstract ideas.",
    "I'm curious about subjects outside my own field.",
  ].map(item("openness", false)),
  ...[
    "I prefer routines I already know to new approaches.",
    "I find discussions about theories a waste of time.",
    "I rarely look for new experiences.",
  ].map(item("openness", true)),
  ...[
    "I plan my work before I start.",
    "I finish tasks even when they get dull.",
    "I keep to the deadlines I have promised.",
  ].map(item("conscientiousness", false)),
  ...[
    "I often leave things until the last minute.",
    "My workspace tends to be messy.",
    "I sometimes forget what I agreed to do.",
  ].map(item("conscientiousness", true)),
  ...[
    "I get energy from being around people.",
    "I find it easy to start a conversation with a stranger.",
    "I like to speak up in meetings.",
  ].map(item("extraversion", false)),
  ...[
    "I prefer to work alone.",
    "After a busy day with people, I need time by myself.",
    "I tend to stay in the background in a group.",
  ].map(item("extraversion", true)),
  ...[
    "I try to see things from other people's point of view.",
    "I'm happy to help colleagues even when it isn't my job.",
    "I trust people until they give me a reason not to.",
  ].map(item("agreeableness", false)),
  ...[
    "I put my own goals first, even if others lose out.",
    "I find it hard to forgive people who let me down.",
    "I tend to criticise other people's ideas sharply.",
  ].map(item("agreeableness", true)),
  ...[
    "I stay calm under pressure.",
    "I recover quickly from setbacks.",
    "I rarely worry about things that might go wrong.",
  ].map(item("stability", false)),
  ...[
    "I get stressed easily.",
    "My mood changes a lot during a day.",
    "Criticism stays on my mind for a long time.",
  ].map(item("stability", true)),
];

export const SCALE = [
  "Strongly disagree",
  "Disagree",
  "Neither",
  "Agree",
  "Strongly agree",
] as const;

function shuffle<T>(rng: Rng, xs: readonly T[]): T[] {
  const out = [...xs];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * How many statements the visitor can choose to answer. Each length takes the
 * same number from every trait, half of them worded the other way round.
 */
export const LENGTHS = [10, 20, 30] as const;
export type Length = (typeof LENGTHS)[number];

/** About how many minutes a length takes, at some ten seconds a statement. */
export const minutesFor = (count: number) => Math.max(1, Math.round(count / 6));

/** `count` statements in a mixed order, so the traits take turns; all of them by default. */
export function makePersonalityTest(seed: number, count: number = ITEMS.length): Item[] {
  const rng = makeRng(seed);
  const perHalf = Math.max(1, Math.round(count / TRAITS.length / 2));
  const chosen = TRAITS.flatMap(({ id }) =>
    [false, true].flatMap((reversed) =>
      shuffle(
        rng,
        ITEMS.filter((it) => it.trait === id && it.reversed === reversed),
      ).slice(0, perHalf),
    ),
  );
  return shuffle(rng, chosen);
}

export type TraitScore = {
  trait: Trait;
  /** 0 when every answer points to the low end, 100 when every one points to the high end. */
  score: number;
  /**
   * The statements and their opposites disagreed: on average the answers to
   * the two halves are more than 1.5 steps apart on the five-step scale.
   */
  inconsistent: boolean;
};

/** Scores from answers 0–4 (Strongly disagree … Strongly agree), in the order of `items`. */
export function scoreTraits(items: Item[], answers: number[]): TraitScore[] {
  return TRAITS.map(({ id }) => {
    const mine = items.map((it, i) => ({ it, a: answers[i] })).filter(({ it }) => it.trait === id);
    const toward = (x: { it: Item; a: number }) => (x.it.reversed ? 4 - x.a : x.a);
    const mean = (xs: { it: Item; a: number }[]) =>
      xs.reduce((s, x) => s + toward(x), 0) / Math.max(1, xs.length);
    const straight = mine.filter((x) => !x.it.reversed);
    const turned = mine.filter((x) => x.it.reversed);
    return {
      trait: id,
      score: Math.round((mean(mine) / 4) * 100),
      inconsistent: Math.abs(mean(straight) - mean(turned)) > 1.5,
    };
  });
}
