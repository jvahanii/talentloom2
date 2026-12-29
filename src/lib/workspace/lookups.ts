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
