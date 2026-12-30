/** Questions a person may ask the assistant in a day (UTC). */
export const DAILY_QUESTIONS = 5;
export const SUPERUSER_DAILY_QUESTIONS = 50;

export const dailyQuestions = (superuser: boolean) =>
  superuser ? SUPERUSER_DAILY_QUESTIONS : DAILY_QUESTIONS;
