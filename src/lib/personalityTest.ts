/**
 * Statements for the personality practice test at /aptitude/personality:
 * forty for each of the five broad traits personality tests in hiring usually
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

export type Item = {
  /**
   * Stable id: the trait's first letter and a number, "o1"–"o40" for
   * openness and so on; 1–20 are the statements, 21–40 their opposites.
   * Translations are keyed by it, so never renumber: add new ones at the end.
   */
  id: string;
  text: string;
  trait: Trait;
  reversed: boolean;
};

const item =
  (trait: Trait, reversed: boolean) =>
  (text: string): Omit<Item, "id"> => ({ text, trait, reversed });

const PREFIX: Record<Trait, string> = {
  openness: "o",
  conscientiousness: "c",
  extraversion: "e",
  agreeableness: "a",
  stability: "s",
};

/** Numbers the statements of each trait in the order they're listed. */
function withIds(items: Omit<Item, "id">[]): Item[] {
  const seen: Partial<Record<Trait, number>> = {};
  return items.map((it) => {
    seen[it.trait] = (seen[it.trait] ?? 0) + 1;
    return { id: `${PREFIX[it.trait]}${seen[it.trait]}`, ...it };
  });
}

export const ITEMS: Item[] = withIds([
  ...[
    "I enjoy trying out new ways of doing things.",
    "I like thinking about abstract ideas.",
    "I'm curious about subjects outside my own field.",
    "I enjoy finding connections between ideas from different fields.",
    "I like to experiment when I solve a problem.",
    "I often come up with new ideas at work.",
    "I enjoy learning skills that I don't strictly need.",
    "I like to question how things have always been done.",
    "I enjoy art, music or books that make me think.",
    "I'm interested in how other cultures work.",
    "I like tasks that let me use my imagination.",
    "I read about topics just because they interest me.",
    "I welcome changes at work that bring something new to learn.",
    "I like to look at a problem from several angles before I decide.",
    "I enjoy brainstorming with others.",
    "I'm quick to try new tools and apps.",
    "I like to travel to places I don't know.",
    "I enjoy complex problems that have no obvious answer.",
    "I like to hear opinions that differ from mine.",
    "I often wonder how things could be done better.",
  ].map(item("openness", false)),
  ...[
    "I prefer routines I already know to new approaches.",
    "I find discussions about theories a waste of time.",
    "I rarely look for new experiences.",
    "I prefer clear instructions to open-ended tasks.",
    "I don't see much point in art I don't immediately understand.",
    "I stick to what has worked before.",
    "I find it tiring to learn new systems.",
    "I prefer practical tasks to creative ones.",
    "I'm not very interested in how things work behind the scenes.",
    "I'd rather perfect one method than try several.",
    "I get impatient when a discussion wanders off the topic.",
    "I rarely change my opinions.",
    "I prefer familiar food and familiar places.",
    "I find brainstorming sessions frustrating.",
    "New ideas usually seem risky to me.",
    "I seldom daydream.",
    "I like jobs where every day is much the same.",
    "I don't enjoy puzzles or riddles.",
    "I keep to my own field and leave other subjects to others.",
    "I find it hard to see the value of philosophical questions.",
  ].map(item("openness", true)),
  ...[
    "I plan my work before I start.",
    "I finish tasks even when they get dull.",
    "I keep to the deadlines I have promised.",
    "I keep a list of what I need to do.",
    "I check my work carefully before I hand it in.",
    "I start tasks well before they are due.",
    "I keep my files and emails in order.",
    "I follow through on what I promise.",
    "I like to have a clear plan for the week.",
    "I pay attention to details.",
    "I prepare well for meetings.",
    "I work steadily even when nobody is checking.",
    "I set goals for myself and keep track of them.",
    "I tidy up when I finish a task.",
    "I read the instructions before I begin.",
    "I finish one thing before I start the next.",
    "I'm usually on time.",
    "I keep working on a problem until it is solved.",
    "I think things through before I act.",
    "I take my responsibilities seriously.",
  ].map(item("conscientiousness", false)),
  ...[
    "I often leave things until the last minute.",
    "My workspace tends to be messy.",
    "I sometimes forget what I agreed to do.",
    "I often start things that I don't finish.",
    "I make careless mistakes.",
    "I find it hard to keep to a schedule.",
    "I put off tasks I don't like.",
    "I lose track of where I have put things.",
    "I act on impulse more than on a plan.",
    "I get distracted easily when I work.",
    "I'm often late for meetings.",
    "I skim instructions and work things out as I go.",
    "I let small tasks pile up.",
    "I find routine checks boring and skip them.",
    "I change my plans at the last minute.",
    "I leave the details for others to sort out.",
    "My to-do lists tend to get forgotten.",
    "I give up when a task gets hard.",
    "I underestimate how long things will take.",
    "I find it hard to get going in the morning.",
  ].map(item("conscientiousness", true)),
  ...[
    "I get energy from being around people.",
    "I find it easy to start a conversation with a stranger.",
    "I like to speak up in meetings.",
    "I enjoy being the centre of attention.",
    "I make friends easily at a new workplace.",
    "I like to work in a busy, lively place.",
    "I'm happy to present in front of a group.",
    "I enjoy social events after work.",
    "I talk to many different people during a day.",
    "I like to take the lead in a group.",
    "I enjoy meeting new customers or partners.",
    "I like to think out loud with others.",
    "I'm usually the one who starts a conversation.",
    "I prefer phone calls to email.",
    "I enjoy team work more than working on my own.",
    "I feel comfortable in a room full of people I don't know.",
    "I bring energy to a group.",
    "I like to share my ideas straight away.",
    "I enjoy networking events.",
    "I'm quick to volunteer for tasks that involve people.",
  ].map(item("extraversion", false)),
  ...[
    "I prefer to work alone.",
    "After a busy day with people, I need time by myself.",
    "I tend to stay in the background in a group.",
    "I'd rather listen than talk.",
    "I find small talk tiring.",
    "I prefer email to phone calls.",
    "I keep my thoughts to myself in meetings.",
    "I avoid being the centre of attention.",
    "I prefer a few close colleagues to many acquaintances.",
    "I find large events draining.",
    "I need a quiet place to concentrate.",
    "I think things over alone before I share them.",
    "I'm reserved with people I don't know.",
    "I'd rather not present in front of a group.",
    "I let others lead the conversation.",
    "I prefer a quiet evening to a party.",
    "I find open-plan offices too noisy.",
    "I don't say much in a new group.",
    "I wait for others to start a conversation.",
    "I prefer my own tasks to group projects.",
  ].map(item("extraversion", true)),
  ...[
    "I try to see things from other people's point of view.",
    "I'm happy to help colleagues even when it isn't my job.",
    "I trust people until they give me a reason not to.",
    "I look for solutions that work for everyone.",
    "I notice when a colleague is having a hard time.",
    "I'm patient with people who are learning.",
    "I give others credit for their work.",
    "I try not to hurt people's feelings.",
    "I'm willing to give way to keep the peace.",
    "I listen before I give my opinion.",
    "I'd rather cooperate than compete.",
    "I forgive mistakes easily.",
    "I stay polite even when I disagree.",
    "I believe most people mean well.",
    "I'm happy to share what I know.",
    "I thank people for their help.",
    "I try to make newcomers feel welcome.",
    "I care about how my decisions affect others.",
    "I treat everyone with respect, whatever their role.",
    "I'm ready to change my plans to help someone.",
  ].map(item("agreeableness", false)),
  ...[
    "I put my own goals first, even if others lose out.",
    "I find it hard to forgive people who let me down.",
    "I tend to criticise other people's ideas sharply.",
    "I like to win arguments.",
    "I suspect people have hidden motives.",
    "I say what I think even if it hurts.",
    "I find other people's problems tiresome.",
    "I don't mind being unpopular if I get results.",
    "I'm quick to point out other people's mistakes.",
    "I compete with my colleagues.",
    "I find it hard to admit that someone else was right.",
    "I get irritated by people who are slow.",
    "I keep useful information to myself.",
    "I push hard to get my way in negotiations.",
    "I rarely ask colleagues how they are doing.",
    "I think people should solve their own problems.",
    "I can be cold with people I don't like.",
    "I hold grudges.",
    "I interrupt people when I disagree.",
    "I care more about the result than about people's feelings.",
  ].map(item("agreeableness", true)),
  ...[
    "I stay calm under pressure.",
    "I recover quickly from setbacks.",
    "I rarely worry about things that might go wrong.",
    "I stay relaxed when plans change suddenly.",
    "I take criticism in my stride.",
    "I sleep well even before an important day.",
    "I keep a cool head in a crisis.",
    "I rarely feel nervous before a presentation.",
    "Small things seldom irritate me.",
    "I feel confident about my abilities.",
    "I can let go of a mistake once it has been put right.",
    "I handle tight deadlines without panicking.",
    "My mood is usually even.",
    "I don't take setbacks personally.",
    "I can switch off from work in the evening.",
    "I stay calm when others get upset.",
    "I rarely feel overwhelmed.",
    "I can deal with conflict without getting upset.",
    "I trust that things will work out.",
    "I recover quickly when someone is rude to me.",
  ].map(item("stability", false)),
  ...[
    "I get stressed easily.",
    "My mood changes a lot during a day.",
    "Criticism stays on my mind for a long time.",
    "I worry about work outside working hours.",
    "I get nervous before important meetings.",
    "I feel anxious when I don't know what will happen.",
    "I get upset when things go wrong.",
    "A small setback can ruin my day.",
    "I often doubt whether I'm doing well enough.",
    "I feel tense when I have a lot to do.",
    "I get irritated easily.",
    "I go over my mistakes again and again.",
    "I find it hard to relax after a difficult day.",
    "I panic when deadlines get close.",
    "I'm easily hurt by what people say.",
    "I often expect the worst.",
    "Conflicts at work keep me awake at night.",
    "Sudden changes overwhelm me.",
    "I get flustered when I'm put on the spot.",
    "It takes me a long time to calm down after something upsets me.",
  ].map(item("stability", true)),
]);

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

/** The fewest and the most statements the visitor can choose to answer. */
export const MIN_COUNT = 1;
export const MAX_COUNT = ITEMS.length;
/** Lengths offered with one click. */
export const SUGGESTED_COUNTS = [10, 30, 60, 100, 200] as const;
export const DEFAULT_COUNT = 30;

/** About how many minutes a length takes, at some ten seconds a statement. */
export const minutesFor = (count: number) => Math.max(1, Math.round(count / 6));

/** A whole number from MIN_COUNT to MAX_COUNT typed by the visitor, or null. */
export function parseCount(text: string): number | null {
  if (!/^\s*\d+\s*$/.test(text)) return null;
  const n = Number(text);
  return n >= MIN_COUNT && n <= MAX_COUNT ? n : null;
}

/**
 * `count` statements in a mixed order, so the traits take turns; all of them
 * by default. The traits share the statements as evenly as they can (the
 * ones that get one more are drawn at random), and within each trait the
 * statements and their opposites take turns.
 */
export function makePersonalityTest(seed: number, count: number = ITEMS.length): Item[] {
  const rng = makeRng(seed);
  const n = Math.max(MIN_COUNT, Math.min(MAX_COUNT, Math.round(count)));
  const order = shuffle(rng, TRAITS);
  const chosen = order.flatMap(({ id }, k) => {
    const mine = Math.floor(n / TRAITS.length) + (k < n % TRAITS.length ? 1 : 0);
    const [first, second] = shuffle(rng, [false, true]).map((reversed) =>
      shuffle(
        rng,
        ITEMS.filter((it) => it.trait === id && it.reversed === reversed),
      ),
    );
    return range(mine).map((i) => (i % 2 === 0 ? first : second)[Math.floor(i / 2)]);
  });
  return shuffle(rng, chosen);
}

const range = (n: number) => Array.from({ length: n }, (_, i) => i);

export type TraitScore = {
  trait: Trait;
  /** How many statements on this trait were answered; 0 leaves it without a score. */
  count: number;
  /** 0 when every answer points to the low end, 100 when every one points to the high end; null without statements. */
  score: number | null;
  /**
   * The statements and their opposites disagreed: on average the answers to
   * the two halves are more than 1.5 steps apart on the five-step scale.
   * Only when there were statements both ways.
   */
  inconsistent: boolean;
};

/**
 * Scores from answers 0–4 (Strongly disagree … Strongly agree), in the order
 * of `items`; null for a statement left unanswered, which doesn't count.
 */
export function scoreTraits(items: Item[], answers: (number | null)[]): TraitScore[] {
  return TRAITS.map(({ id }) => {
    // Unanswered statements (a questionnaire ended early) don't count.
    const mine = items
      .map((it, i) => ({ it, a: answers[i] }))
      .filter((x): x is { it: Item; a: number } => x.it.trait === id && typeof x.a === "number");
    const toward = (x: { it: Item; a: number }) => (x.it.reversed ? 4 - x.a : x.a);
    const mean = (xs: { it: Item; a: number }[]) =>
      xs.reduce((s, x) => s + toward(x), 0) / Math.max(1, xs.length);
    const straight = mine.filter((x) => !x.it.reversed);
    const turned = mine.filter((x) => x.it.reversed);
    return {
      trait: id,
      count: mine.length,
      score: mine.length > 0 ? Math.round((mean(mine) / 4) * 100) : null,
      inconsistent:
        straight.length > 0 && turned.length > 0 && Math.abs(mean(straight) - mean(turned)) > 1.5,
    };
  });
}
