import { expect, it } from 'vitest';
import { kooz, koozGames } from './kooz';

const lost = (ids: string[], goals: number) => ({
  id: '',
  winnerIds: ['w'],
  loserIds: ids,
  goals: [goals, 0] as [number, number],
});

it('adds up goals taken in lost matches, ties shared', () => {
  expect(kooz([])).toEqual({ ids: [], goals: 0 });
  expect(kooz([lost(['a'], 3), lost(['b'], 2), lost(['b'], 2)])).toEqual({ ids: ['b'], goals: 4 });
  expect(kooz([lost(['a', 'b'], 2)])).toEqual({ ids: ['a', 'b'], goals: 2 });
});

it('lists the matches behind the kooz with a running count that ends on the total', () => {
  const games = [lost(['a'], 3), lost(['b'], 5), lost(['c'], 1), lost(['a'], 2)];
  expect(koozGames(games, ['a']).map((g) => g.total)).toEqual([3, 5]);
  expect(koozGames(games, ['a', 'b']).map((g) => g.total)).toEqual([3, 5, 5]);
});
