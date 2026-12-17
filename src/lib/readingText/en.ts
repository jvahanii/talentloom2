import { PASSAGES } from "../readingTest";
import type { ReadingText } from "./types";

/** English, the language the texts are written in: they come from readingTest.ts. */
export const en: ReadingText = {
  label: "Verbal reasoning",
  title: "Reading comprehension practice test",
  intro:
    "Read a short text, then decide about each statement: is it true, false, or can't you say from the text? This is a common way aptitude tests check careful reading.",
  facts: (p, s) => [
    `${p} short texts, ${s} statements`,
    "True, False or Cannot say",
    "Every answer explained",
    "Optional anti-cheat mode",
  ],
  timerHint: (m) => `${m} minutes is about a minute a statement.`,
  answersHeading: "The three answers",
  verdicts: ["True", "False", "Cannot say"],
  meanings: [
    "The text says so, or it follows from what the text says.",
    "The text says something that contradicts it.",
    "The text doesn't give enough to tell either way.",
  ],
  tipsHeading: "Tips",
  tips: [
    "Go only by the text, not by what you know or what seems likely.",
    'Watch small words: "only", "all", "most", "at least". One word can turn a statement false.',
    'A reason or a result the text doesn\'t state is "Cannot say", even when it sounds plausible.',
  ],
  statementLabel: "Statement",
  question: "Is the statement true, false, or can't you say from the text?",
  byText: "By text",

  passages: Object.fromEntries(
    PASSAGES.map((p) => [p.id, { title: p.title, paragraphs: p.paragraphs }]),
  ),
  statements: Object.fromEntries(
    PASSAGES.flatMap((p) => p.statements.map((s) => [s.id, { text: s.text, why: s.why }])),
  ),
};
