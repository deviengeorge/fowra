import type { Match } from './types';

/** الكوز: whoever took the most goals in the matches they lost. Ties share it. */
export function kooz(matches: Match[]) {
  const taken = new Map<string, number>();
  for (const m of matches) for (const id of m.loserIds) taken.set(id, (taken.get(id) ?? 0) + m.goals[0]);
  const goals = Math.max(0, ...taken.values());
  return { ids: [...taken].filter(([, n]) => n === goals).map(([id]) => id), goals };
}

/** The matches that built the الكوز, oldest first, each with the count so far. */
export function koozGames(matches: Match[], ids: string[]) {
  const taken = new Map(ids.map((id) => [id, 0]));
  return matches
    .filter((m) => m.loserIds.some((id) => taken.has(id)))
    .map((match) => {
      for (const id of match.loserIds) if (taken.has(id)) taken.set(id, taken.get(id)! + match.goals[0]);
      // tied players may have lost different matches: the count follows whoever is ahead
      return { match, total: Math.max(...taken.values()) };
    });
}
