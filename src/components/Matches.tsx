import { t } from '../i18n';
import { useState } from 'react';
import { buzz } from '../lib/feedback';
import { kooz, koozGames } from '../lib/kooz';
import type { Match, Player } from '../lib/types';
import { Confirm, Dialog, Sheets } from './Dialog';
import { Icon } from './Icon';
import { KoozShow } from './KoozShow';
import { useSheet } from './useSheet';

const names = (players: Player[], ids: string[]) =>
  players
    .filter((p) => ids.includes(p.id))
    .map((p) => p.name)
    .join(t('list.and'));

export function MatchList({
  players,
  matches,
  onRemove,
}: {
  players: Player[];
  matches: Match[];
  onRemove?: (id: string) => void;
}) {
  const worst = kooz(matches);
  const { sheet, of, open, close } = useSheet();
  return (
    <>
      {worst.ids.length > 0 && (
        // the key replays the animation after every result
        <button
          type="button"
          className="kooz"
          key={`${matches.length} ${worst.ids}`}
          onClick={() => {
            buzz([100, 80, 100, 80, 500]);
            open('kooz');
          }}
        >
          <span className="mug">
            <Icon name="loser" />
          </span>
          <span>
            {t('results.koozLabel')} <b>{names(players, worst.ids)}</b>
            <small>{t('results.conceded', { n: worst.goals })}</small>
          </span>
        </button>
      )}
      <Sheets>
        {sheet === 'kooz' && worst.ids.length > 0 && (
          <Dialog title={t('results.kooz')} onClose={close}>
            <KoozShow
              name={names(players, worst.ids)}
              goals={worst.goals}
              games={koozGames(matches, worst.ids).map(({ match, total }) => ({
                vs: names(players, match.winnerIds),
                lost: match.goals[0],
                won: match.goals[1],
                total,
              }))}
            />
          </Dialog>
        )}
      </Sheets>
      <Sheets>
        {sheet === 'unscore' && of && onRemove && (
          <Confirm
            title={t('results.deleteAsk')}
            yes={t('results.delete')}
            onClose={close}
            onYes={() => onRemove(of)}
          />
        )}
      </Sheets>
      {matches.map((m) => (
        <div className="card row match" key={m.id}>
          <strong className="min-w-0 flex-1">{names(players, m.winnerIds)}</strong>
          {/* RTL puts the first number next to the winners */}
          <b className="money">
            {m.goals[0]} - {m.goals[1]}
          </b>
          <span className="min-w-0 flex-1 text-end text-soft">{names(players, m.loserIds)}</span>
          {onRemove && (
            <button
              className="ghost w-11 px-0"
              aria-label={t('results.delete')}
              onClick={() => open('unscore', { of: m.id })}
            >
              <Icon name="close" />
            </button>
          )}
        </div>
      ))}
    </>
  );
}

export function MatchForm({
  players,
  onSave,
}: {
  players: Player[];
  onSave: (winnerIds: string[], loserIds: string[], goals: [number, number]) => void;
}) {
  const [winners, setWinners] = useState<string[]>([]);
  const [won, setWon] = useState('');
  const [lost, setLost] = useState('');
  const losers = players.filter((p) => !winners.includes(p.id)).map((p) => p.id);
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSave(winners, losers, [Number(won), Number(lost)]);
      }}
    >
      <p className="muted">{t('results.pickWinners')}</p>
      <div className="items">
        {players.map((p) => (
          <button
            type="button"
            key={p.id}
            aria-pressed={winners.includes(p.id)}
            className={winners.includes(p.id) ? 'toggle on' : 'ghost'}
            onClick={() => setWinners(winners.includes(p.id) ? winners.filter((x) => x !== p.id) : [...winners, p.id])}
          >
            {p.name}
          </button>
        ))}
      </div>
      <label>
        {t('results.winnerGoals')}
        <input
          type="number"
          inputMode="numeric"
          min={lost === '' ? 1 : Number(lost) + 1}
          step={1}
          required
          value={won}
          onChange={(e) => setWon(e.target.value)}
        />
      </label>
      <label>
        {t('results.loserGoals')}
        <input
          type="number"
          inputMode="numeric"
          min={0}
          step={1}
          required
          value={lost}
          onChange={(e) => setLost(e.target.value)}
        />
      </label>
      <button disabled={!winners.length || !losers.length}>{t('results.save')}</button>
    </form>
  );
}
