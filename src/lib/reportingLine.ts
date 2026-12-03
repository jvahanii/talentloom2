/** A supervisor relationship: `supervisor_id` supervises `person_id`. */
export type SupervisorEdge = { person_id: string; supervisor_id: string };

/**
 * Everyone below `me` in the supervisor relationships, at any depth: the people
 * a supervisor sees the personal records of. Mirrors manages_person() in the database.
 */
export function reportsBelow(edges: SupervisorEdge[], me: string): Set<string> {
  const below = new Set<string>();
  const queue = [me];
  while (queue.length) {
    const boss = queue.shift() as string;
    for (const e of edges) {
      if (e.supervisor_id === boss && e.person_id !== me && !below.has(e.person_id)) {
        below.add(e.person_id);
        queue.push(e.person_id);
      }
    }
  }
  return below;
}
