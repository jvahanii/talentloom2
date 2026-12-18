/**
 * Texts and statements for the reading comprehension practice test at
 * /aptitude/reading. Each statement is True (the text says so, or it follows
 * directly), False (the text says otherwise) or Cannot say (the text doesn't
 * tell). The texts are written for Talentloom; the places and companies in
 * them are made up.
 */
import { makeRng, type Rng } from "./reasoningTest";

export const VERDICTS = ["True", "False", "Cannot say"] as const;
export type Verdict = 0 | 1 | 2;
const T: Verdict = 0;
const F: Verdict = 1;
const CS: Verdict = 2;

/** A statement's id is its text's id and its place there ("ferry1" … "ferry4"); translations use it. */
export type Statement = { id: string; text: string; verdict: Verdict; why: string };
export type Passage = {
  /** What translations know the text by. */
  id: string;
  title: string;
  paragraphs: string[];
  statements: Statement[];
};

type Draft = Omit<Passage, "statements"> & { statements: Omit<Statement, "id">[] };

const DRAFTS: Draft[] = [
  {
    id: "ferry",
    title: "A new ferry timetable",
    paragraphs: [
      "From 1 March, the ferry between Lindvik and the island of Sorö runs every 40 minutes on weekdays, instead of every hour. The first departure from Lindvik is still at 6.20. At weekends the ferry keeps its hourly timetable.",
      "The change follows a survey in which most island residents said they travel to work on the mainland. Tickets bought before 1 March remain valid until the end of April. The ferry company has not decided whether the more frequent service will continue after the summer.",
    ],
    statements: [
      {
        text: "From 1 March, the ferry runs more often on weekdays than it did before.",
        verdict: T,
        why: "It runs every 40 minutes instead of every hour, which is more often.",
      },
      {
        text: "From 1 March, the ferry runs every 40 minutes at weekends.",
        verdict: F,
        why: "At weekends the ferry keeps its hourly timetable.",
      },
      {
        text: "The more frequent weekday service will end after the summer.",
        verdict: CS,
        why: "The company has not decided yet, so the text can't tell whether it ends or continues.",
      },
      {
        text: "A ticket bought in February can still be used in May.",
        verdict: F,
        why: "Tickets bought before 1 March are valid only until the end of April.",
      },
    ],
  },
  {
    id: "plants",
    title: "Plants in meeting rooms",
    paragraphs: [
      "Nordbyte, a software company with 120 employees, placed plants in half of its meeting rooms for three months. Employees then rated each room they had used.",
      "Rooms with plants received higher ratings for comfort, but there was no difference in how productive people felt their meetings were. The company's facilities manager noted that the rooms with plants were also the ones with windows. Nordbyte now plans to add plants to the remaining rooms next year.",
    ],
    statements: [
      {
        text: "Employees rated the rooms with plants as more comfortable.",
        verdict: T,
        why: "Rooms with plants received higher ratings for comfort.",
      },
      {
        text: "Meetings in rooms with plants felt more productive to employees.",
        verdict: F,
        why: "There was no difference in how productive people felt their meetings were.",
      },
      {
        text: "The plants are the reason the rooms were rated more comfortable.",
        verdict: CS,
        why: "The rooms with plants also had windows, so the text can't tell whether the plants or the windows made the difference.",
      },
      {
        text: "Nordbyte has more than 100 employees.",
        verdict: T,
        why: "The company has 120 employees.",
      },
    ],
  },
  {
    id: "library",
    title: "Longer library hours",
    paragraphs: [
      "The Kallio public library will try longer opening hours this autumn. From September to November it will stay open until 22.00 on Tuesdays and Thursdays, two hours later than now.",
      "No staff will be on duty after 20.00: visitors will enter with their library card and borrow books from self-service machines. Children under 15 may stay after 20.00 only with an adult. If the trial attracts enough visitors, the library will apply for funding to make the longer hours permanent.",
    ],
    statements: [
      {
        text: "During the trial, the library closes at 22.00 on Tuesdays.",
        verdict: T,
        why: "From September to November it stays open until 22.00 on Tuesdays and Thursdays.",
      },
      {
        text: "At present the library closes at 20.00 on Thursdays.",
        verdict: T,
        why: "22.00 is two hours later than now, so it now closes at 20.00.",
      },
      {
        text: "A 14-year-old may visit the library alone at 21.00 on a Thursday in October.",
        verdict: F,
        why: "Children under 15 may stay after 20.00 only with an adult.",
      },
      {
        text: "The longer opening hours will become permanent.",
        verdict: CS,
        why: "That depends on visitors and on funding the library will apply for; the text doesn't say how it turns out.",
      },
    ],
  },
  {
    id: "cycling",
    title: "A bonus for cycling to work",
    paragraphs: [
      "Starting this year, Vireo pays a monthly bonus of 20 euros to employees who cycle to work on at least ten working days a month. Employees record their trips in the company's travel app. The bonus is not paid for months in which an employee works mostly from home.",
      "In the first three months, 46 employees received the bonus at least once. Vireo says the scheme is meant to improve health and reduce the cost of car parking.",
    ],
    statements: [
      {
        text: "An employee who works at the office most of a month and cycles to work on twelve days that month gets the bonus.",
        verdict: T,
        why: "Twelve days is at least ten, and the employee did not work mostly from home.",
      },
      {
        text: "The bonus is 20 euros for each day an employee cycles to work.",
        verdict: F,
        why: "The bonus is 20 euros a month, not a day.",
      },
      {
        text: "Fewer employees drive to work since the scheme started.",
        verdict: CS,
        why: "Lower parking costs are an aim of the scheme, but the text says nothing about whether driving has fallen.",
      },
      {
        text: "Lowering the cost of car parking is one of the aims of the scheme.",
        verdict: T,
        why: "Vireo says the scheme is meant to reduce the cost of car parking.",
      },
    ],
  },
  {
    id: "rye",
    title: "A new rye bread",
    paragraphs: [
      "Mäkinen's Bakery has changed the recipe of its rye bread. The new bread has less salt: 1.1 grams per 100 grams, down from 1.4. To keep the taste, the bakers now let the dough rise for longer. The price stays the same.",
      "In a tasting at the shop, 30 of 50 customers preferred the new bread, 12 preferred the old one and 8 could not tell the difference.",
    ],
    statements: [
      {
        text: "The new rye bread contains less salt than the old one.",
        verdict: T,
        why: "It has 1.1 grams of salt per 100 grams, down from 1.4.",
      },
      {
        text: "Most of the customers in the tasting preferred the old bread.",
        verdict: F,
        why: "Only 12 of 50 preferred the old bread; 30 preferred the new one.",
      },
      {
        text: "The new bread costs more than the old one.",
        verdict: F,
        why: "The price stays the same.",
      },
      {
        text: "The longer rising time makes the bread healthier.",
        verdict: CS,
        why: "The text says the longer rising keeps the taste; it says nothing about health.",
      },
    ],
  },
  {
    id: "remote",
    title: "Working from home",
    paragraphs: [
      "At Pellava, employees may work from home up to three days a week, as agreed with their supervisor. New employees work at the office for their whole first month so they can get to know their team.",
      "Every team meets at the office on Wednesdays. Employees who live more than 100 kilometres from the office may agree on other arrangements with HR.",
    ],
    statements: [
      {
        text: "A new employee may work from home in their second week.",
        verdict: F,
        why: "New employees work at the office for their whole first month.",
      },
      {
        text: "An employee who lives 150 kilometres from the office may work from home four days a week.",
        verdict: CS,
        why: "Such an employee may agree on other arrangements with HR, but the text doesn't say what those arrangements may be.",
      },
      {
        text: "Team members are expected at the office on Wednesdays.",
        verdict: T,
        why: "Every team meets at the office on Wednesdays.",
      },
      {
        text: "With their supervisor's agreement, an employee may work from home three days a week.",
        verdict: T,
        why: "Employees may work from home up to three days a week, as agreed with their supervisor.",
      },
    ],
  },
  {
    id: "lake",
    title: "Water quality at the lake",
    paragraphs: [
      "Every summer, volunteers measure the water at six beaches around Lake Tuuli. This year the water was clear enough for swimming at all six beaches in June. In July, two beaches had to be closed for a week because of blue-green algae.",
      "Algae grow faster in warm water, and July was the warmest month of the summer. The town has asked residents not to use fertiliser on lawns near the shore.",
    ],
    statements: [
      {
        text: "All six beaches were open for the whole of July.",
        verdict: F,
        why: "Two beaches were closed for a week in July.",
      },
      {
        text: "This year July was warmer than June.",
        verdict: T,
        why: "July was the warmest month of the summer, so it was warmer than June.",
      },
      {
        text: "Fertiliser from lawns caused the algae in July.",
        verdict: CS,
        why: "The town asks residents not to use fertiliser, but the text doesn't say what caused this year's algae.",
      },
      {
        text: "The water at the beaches is measured by volunteers.",
        verdict: T,
        why: "Every summer, volunteers measure the water at the six beaches.",
      },
    ],
  },
  {
    id: "train",
    title: "Train tickets",
    paragraphs: [
      "Since May, travellers on the regional train can buy tickets only in the app or from the machine at the station; tickets are no longer sold on board. Travellers over 65 can still buy a ticket from the conductor if they pay by card.",
      "A single ticket costs 4.50 euros in the app and 5.00 euros from the machine. Monthly passes are sold only in the app.",
    ],
    statements: [
      {
        text: "A 70-year-old traveller can buy a ticket on board and pay in cash.",
        verdict: F,
        why: "Travellers over 65 can buy from the conductor only if they pay by card.",
      },
      {
        text: "A single ticket costs less in the app than from the machine.",
        verdict: T,
        why: "It costs 4.50 euros in the app and 5.00 euros from the machine.",
      },
      {
        text: "A monthly pass can be bought from the machine at the station.",
        verdict: F,
        why: "Monthly passes are sold only in the app.",
      },
      {
        text: "Most travellers now buy their tickets in the app.",
        verdict: CS,
        why: "The text gives no numbers on how travellers buy their tickets.",
      },
    ],
  },
];

export const PASSAGES: Passage[] = DRAFTS.map((p) => ({
  ...p,
  statements: p.statements.map((st, i) => ({ id: `${p.id}${i + 1}`, ...st })),
}));

/** How many texts one test has; each brings its four statements. */
export const READING_PASSAGES = 4;
/** A suggested time limit: about a minute a statement. */
export const READING_MINUTES = 16;

function shuffle<T>(rng: Rng, xs: readonly T[]): T[] {
  const out = [...xs];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** A test: four texts (or `count`) picked at random, each with its statements in a random order. */
export function makeReadingTest(seed: number, count: number = READING_PASSAGES): Passage[] {
  const rng = makeRng(seed);
  return shuffle(rng, PASSAGES)
    .slice(0, Math.max(1, Math.min(PASSAGES.length, count)))
    .map((p) => ({ ...p, statements: shuffle(rng, p.statements) }));
}
