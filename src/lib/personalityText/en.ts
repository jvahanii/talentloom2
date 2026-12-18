import { ITEMS, TRAITS, SCALE } from "../personalityTest";
import type { PersonalityText } from "./types";

export const en: PersonalityText = {
  language: "Language",
  allTests: "All aptitude tests",

  label: "Personality",
  title: "Personality practice test",
  intro:
    "Many employers ask candidates to fill in a personality questionnaire. Get to know the format here: say how well each statement describes you, and see your profile on five broad traits at the end.",
  facts: (min, max) => [
    `${min} to ${max} statements, your choice`,
    "No right or wrong answers",
    "Your profile on five traits",
    "No sign-in, nothing saved",
  ],
  lengthLegend: "How many statements",
  ofMax: (max) => `of ${max}`,
  countAria: (min, max) => `Number of statements, ${min} to ${max}`,
  quickChoices: "Quick choices",
  chooseWhole: (min, max) => `Choose a whole number from ${min} to ${max}.`,
  aboutMinutes: (m) => `About ${m} min.`,
  noteAll: "Every statement: the steadiest profile.",
  noteFewerThanTraits:
    "Fewer statements than traits: some traits get none, so the profile covers only some of them.",
  noteEach: (each) => `${each} statements on each trait.`,
  noteShort: "A short test gives only a rough profile.",
  noteLong: "More statements give a steadier profile.",
  start: "Start",
  disclaimer:
    "The statements are written by Talentloom for practice. This is not a validated personality test: your scores show where your answers fall on each scale, not how you compare with other people, and they say nothing about how good you are at a job.",
  tipsHeading: "Tips for the real thing",
  tips: [
    "Answer as you are at work, honestly and without thinking too long.",
    "Questionnaires ask about the same thing in different words, sometimes the other way round. Answers that try to look perfect tend to contradict each other.",
    "No profile is the right one. Employers look for how a profile fits the work, and often talk the results through with you.",
  ],
  traitsHeading: "The five traits",

  page: (p, n) => `Page ${p} of ${n}`,
  answered: (a, n) => `${a} of ${n} answered`,
  answeredAria: "Statements answered",
  howWell: "How well does each statement describe you?",
  previous: "Previous",
  nextPage: "Next page",
  seeProfile: "See my profile",
  answerAll: "Answer every statement on the page to go on.",
  endTest: "End test",
  endTitle: "End the questionnaire now?",
  endBody: (answered, total) =>
    `You have answered ${answered} of ${total} statements. The profile will be built from them; the rest stay unanswered.`,
  keepGoing: "Keep going",
  endAndSee: "End and see my profile",
  partialProfile: (answered, total) =>
    `You ended early: this profile is built from the ${answered} of ${total} statements you answered, so it is less steady.`,

  profileLabel: "Your profile",
  profileTitle: "Five traits",
  profileIntro:
    "Where your answers fall on each scale, from 0 to 100. The middle of the scale is 50. Neither end is better than the other.",
  noScore: "No statements on this trait in a test this short, so no score.",
  middle: "Your answers fall near the middle: some of each side.",
  leanHigh: "Your answers lean to the right:",
  leanLow: "Your answers lean to the left:",
  inconsistent: (traits) =>
    `On ${traits} your answers to the statements and to their opposites disagreed: for example, agreeing both that you plan ahead and that you leave things to the last minute. Real questionnaires notice this, so it's worth answering consistently.`,
  notValidated:
    "This is practice, not a validated test: the scores aren't compared with other people's. Real questionnaires are tried out on a large group first and compare you with it.",
  answerAgain: "Answer again",

  scale: [...SCALE] as PersonalityText["scale"],
  traits: Object.fromEntries(
    TRAITS.map((t) => [t.id, { name: t.name, low: t.low, high: t.high }]),
  ) as PersonalityText["traits"],
  statements: Object.fromEntries(ITEMS.map((i) => [i.id, i.text])),
};
