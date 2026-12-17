/**
 * The level of the next puzzle in an adaptive test: one step harder after a
 * right answer, one step easier after anything else, never past either end.
 */
export function nextLevel<L>(levels: readonly L[], current: L | null, right: boolean): L {
  if (current === null) return levels[0];
  const i = levels.indexOf(current) + (right ? 1 : -1);
  return levels[Math.min(levels.length - 1, Math.max(0, i))];
}
