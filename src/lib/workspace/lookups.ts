/** Whether a title holds every word asked for, so "Senior Engineer" finds "Senior Software Engineer". */
export function titleMatches(title: string | null | undefined, asked: string): boolean {
  const words = asked.toLowerCase().split(/\s+/).filter(Boolean);
  const text = (title ?? "").toLowerCase();
  return words.every((word) => text.includes(word));
}

export type SourceResult = {
  source: string;
  total: number;
  offers: number;
  hired: number;
  offer_conversion_percent: number;
};

/**
 * Candidates by source, the best offer conversion first. An offer counts
 * whether it is open or already led to a hire.
 */
export function sourceResults(rows: { source: string | null; stage: string }[]): SourceResult[] {
  const bySource = new Map<string, { total: number; offers: number; hired: number }>();
  for (const { source, stage } of rows) {
    const key = source || "unknown";
    const sums = bySource.get(key) ?? { total: 0, offers: 0, hired: 0 };
    sums.total += 1;
    if (stage === "offer" || stage === "hired") sums.offers += 1;
    if (stage === "hired") sums.hired += 1;
    bySource.set(key, sums);
  }
  return [...bySource]
    .map(([source, sums]) => ({
      source,
      ...sums,
      offer_conversion_percent: Math.round((sums.offers / sums.total) * 100),
    }))
    .sort((a, b) => b.offer_conversion_percent - a.offer_conversion_percent || b.total - a.total);
}

const twoDecimals = (n: number) => Math.round(n * 100) / 100;

/** The mean of some figures, to two decimals; null when there are none. */
export function average(values: number[]): number | null {
  return values.length ? twoDecimals(values.reduce((a, b) => a + b, 0) / values.length) : null;
}

/** The middle figure (of an even number, the mean of the middle two); null when there are none. */
export function median(values: number[]): number | null {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return twoDecimals(
    sorted.length % 2 ? sorted[middle]! : (sorted[middle - 1]! + sorted[middle]!) / 2,
  );
}

/** A stored record without its ids, keys, time stamps and empty fields. */
export function recordFields(row: Record<string, unknown> | null): Record<string, unknown> | null {
  if (!row) return null;
  return Object.fromEntries(
    Object.entries(row).filter(
      ([key, value]) => value !== null && !/(^|_)(id|by|at|key)$/.test(key) && key !== "tone",
    ),
  );
}
