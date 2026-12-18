/* A deadline in a datetime-local input (the browser's local time) and back. */

/** A datetime-local input's value from a stored time. */
export const toLocalInput = (iso: string | null) => {
  if (!iso) return "";
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

/** A stored time from a datetime-local input's value, or null when empty. */
export const fromLocalInput = (v: string) => (v ? new Date(v).toISOString() : null);

/** A week from today at 23:59, as a datetime-local value. */
export const inAWeek = () => {
  const d = new Date(Date.now() + 7 * 86_400_000);
  d.setHours(23, 59, 0, 0);
  return toLocalInput(d.toISOString());
};

/** A deadline as people read it, e.g. "Fri 25 Dec, 23:59". */
export const formatDeadline = (iso: string) =>
  new Intl.DateTimeFormat(undefined, {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
