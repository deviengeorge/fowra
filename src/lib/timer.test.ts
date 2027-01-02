import { expect, it } from 'vitest';
import { timerFor } from './timer';
import type { Session } from './types';

const session: Session = {
  id: 's',
  room: { id: 'r', name: 'Room 1', singlePrice: 40, multiPrice: 60, items: [] },
  players: [{ id: 'a', name: 'Ali' }],
  periods: [{ id: 'p', start: 1000, end: null, playerIds: ['a'] }],
  orders: [],
  status: 'open',
  createdAt: 0,
};

it('counts from the start of the running period', () => {
  expect(timerFor([session])).toMatchObject({ since: 1000, body: 'Ali', every: 1_800_000 });
});

it('shows nothing once the room is stopped or paid', () => {
  expect(timerFor([{ ...session, periods: [{ ...session.periods[0], end: 2000 }] }])).toBeNull();
  expect(timerFor([{ ...session, status: 'paid' }])).toBeNull();
  expect(timerFor([])).toBeNull();
});
