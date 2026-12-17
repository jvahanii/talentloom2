import { useEffect, useState } from "react";

/** The letters of the six choices. */
export const LETTERS = ["A", "B", "C", "D", "E", "F"];

/** The time now, updated twice a second while `running`. */
export function useNow(running: boolean) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => setNow(Date.now()), 500);
    return () => window.clearInterval(id);
  }, [running]);
  return now;
}

/** Milliseconds as m:ss, never below 0:00. */
export const clock = (ms: number) => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

/** The timer chosen before a test: off, or a whole number of minutes as typed. */
export type TimerChoice = { on: boolean; minutes: string };
export const MAX_MINUTES = 180;

/** The minutes as a whole number from 1 to MAX_MINUTES, or null if that isn't what was typed. */
export function parseMinutes(text: string): number | null {
  if (!/^\d+$/.test(text.trim())) return null;
  const n = Number(text.trim());
  return n >= 1 && n <= MAX_MINUTES ? n : null;
}
