/** Everything the reading comprehension test says, in one language. */
export type ReadingText = {
  label: string;
  title: string;
  intro: string;
  facts: (passages: number, statements: number) => string[];
  timerHint: (minutes: number) => string;
  answersHeading: string;
  /** True, False, Cannot say. */
  verdicts: [string, string, string];
  /** What each answer means, starting with a capital letter. */
  meanings: [string, string, string];
  tipsHeading: string;
  tips: [string, string, string];

  /** The small label above each statement. */
  statementLabel: string;
  question: string;
  /** The heading of the results by text. */
  byText: string;

  /** Every text by its id ("ferry", "plants" …). */
  passages: Record<string, { title: string; paragraphs: string[] }>;
  /** Every statement and its explanation by its id ("ferry1" … "ferry4" …). */
  statements: Record<string, { text: string; why: string }>;
};
