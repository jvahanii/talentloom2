import type { Trait } from "../personalityTest";

/** Everything the personality test says, in one language. */
export type PersonalityText = {
  /** "Language", for the language choice. */
  language: string;
  allTests: string;

  label: string;
  title: string;
  intro: string;
  facts: (min: number, max: number) => string[];
  lengthLegend: string;
  ofMax: (max: number) => string;
  countAria: (min: number, max: number) => string;
  quickChoices: string;
  chooseWhole: (min: number, max: number) => string;
  aboutMinutes: (minutes: number) => string;
  noteAll: string;
  noteFewerThanTraits: string;
  noteEach: (each: string) => string;
  noteShort: string;
  noteLong: string;
  start: string;
  disclaimer: string;
  tipsHeading: string;
  tips: [string, string, string];
  traitsHeading: string;

  page: (page: number, pages: number) => string;
  answered: (answered: number, total: number) => string;
  answeredAria: string;
  howWell: string;
  previous: string;
  nextPage: string;
  seeProfile: string;
  answerAll: string;
  /** Ending before every statement is answered. */
  endTest: string;
  endTitle: string;
  endBody: (answered: number, total: number) => string;
  keepGoing: string;
  endAndSee: string;
  /** On a profile from a questionnaire ended early. */
  partialProfile: (answered: number, total: number) => string;

  profileLabel: string;
  profileTitle: string;
  profileIntro: string;
  noScore: string;
  middle: string;
  /** Followed by the description of that end of the scale. */
  leanHigh: string;
  leanLow: string;
  /** `traits`: the trait names, already joined into a list. */
  inconsistent: (traits: string) => string;
  notValidated: string;
  answerAgain: string;

  /** Strongly disagree … Strongly agree. */
  scale: [string, string, string, string, string];
  traits: Record<Trait, { name: string; low: string; high: string }>;
  /** Every statement by its id ("o1", "c21" …). */
  statements: Record<string, string>;
};
