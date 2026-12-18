/* The practice tests, as the public Aptitude page (/aptitude) and the app's
 * Aptitude tests page list them. */

export type PracticeTest = {
  name: string;
  /** What the test is like, in a line; none yet for a test still being made. */
  text?: string;
  facts?: string[];
  /** The test's page, once it is ready. */
  to?:
    | "/aptitude/matrix-reasoning"
    | "/aptitude/matrigma"
    | "/aptitude/number-series"
    | "/aptitude/reading"
    | "/aptitude/personality"
    | "/aptitude/cognitive"
    | "/aptitude/serpentine-sequence";
};

/** The tests, ready ones first. A test without `to` shows as coming soon. */
export const PRACTICE_TESTS: PracticeTest[] = [
  {
    name: "Matrix reasoning",
    text: "Picture matrix puzzles, a classic of reasoning and IQ tests such as Mensa's admission test in Finland: find the rule in a grid of nine pictures and pick the missing one.",
    facts: ["45 puzzles", "Six choices each", "Timer if you want one"],
    to: "/aptitude/matrix-reasoning",
  },
  {
    name: "Matrigma",
    text: "Picture matrix puzzles like those in Matrigma, a reasoning test employers use when hiring. The puzzles adapt: right answers make the next one harder.",
    facts: ["15 puzzles", "Adapts to you", "Real time limits if you want them"],
    to: "/aptitude/matrigma",
  },
  {
    name: "Number series",
    text: "Find the next number in a series, or for a harder test the next two. Number series are a common part of numerical reasoning in aptitude tests.",
    facts: ["20 series", "Find 1 or 2 numbers", "Every answer explained"],
    to: "/aptitude/number-series",
  },
  {
    name: "Reading comprehension",
    text: "Read short texts and decide whether each statement is true, false, or something the text can't tell.",
    facts: ["4 texts", "16 statements", "Every answer explained", "9 languages"],
    to: "/aptitude/reading",
  },
  {
    name: "Cognitive assessment",
    text: "A fast mix of word, number and pattern questions in the format of the PI Cognitive Assessment that many employers use: answer as many as you can in 12 minutes.",
    facts: ["50 questions", "Verbal, numerical, abstract", "Every answer explained"],
    to: "/aptitude/cognitive",
  },
  {
    name: "Personality",
    text: "Get to know the personality questionnaires employers use: say how well statements describe you and see your profile on five traits.",
    facts: ["1 to 200 statements", "Your choice of length", "No right answers", "9 languages"],
    to: "/aptitude/personality",
  },
  {
    name: "Serpentine sequence puzzle",
    text: "A winding row of figures whose shape, colour, size and dot each follow a rule of their own: they repeat, come in runs, go there and back, grow, or go with each other. Work out the rules and pick the figures that come next.",
    facts: ["5 to 100 puzzles", "Six kinds of rule", "8 choices", "Every answer explained"],
    to: "/aptitude/serpentine-sequence",
  },
];
