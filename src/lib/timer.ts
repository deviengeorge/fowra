import { t } from '../i18n';
import { modeOf } from './money';
import { running } from './session';
import type { Session } from './types';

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
  };
}
