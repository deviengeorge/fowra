import { t } from '../i18n';
import { modeOf } from './money';
import { running } from './session';
import type { Session } from './types';

/** How often the same crew gets asked about. */
const REMIND_MS = 30 * 60_000;

/** What the Android timer notification shows, or null when nobody is playing. */
export function timerFor(sessions: Session[]) {
  const session = sessions.find((s) => s.status === 'open');
  const period = session && running(session.periods);
  if (!period) return null;
  const names = period.playerIds.map((id) => session.players.find((p) => p.id === id)?.name).filter(Boolean);
  return {
    channel: t('timer.channel'),
    title: `${session.room.name} · ${t(`mode.${modeOf(period.playerIds.length)}`)}`,
    body: names.join(t('list.comma')),
    since: period.start,
    every: REMIND_MS,
    remindChannel: t('timer.remindChannel'),
    remindTitle: t('timer.remindTitle'),
    remindBody: t('timer.remindBody', { room: session.room.name }),
  };
}
