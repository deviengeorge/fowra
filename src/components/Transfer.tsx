import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { t, type Key } from '../i18n';
import { deleteSession, receiveSession, setTransfer } from '../lib/services/data';
import { qrSVG } from '../lib/qr';
import { shareText } from '../lib/share';
import { cancel, download, idIn, linkFor, openPath, take, upload, type Fail } from '../lib/transfer';
import type { Session } from '../lib/types';
import { useStore } from '../store';
import { Dialog, Sheets } from './Dialog';

const POLL_MS = 3000;
const why: Record<Fail, Key> = { done: 'transfer.done', gone: 'transfer.gone', offline: 'transfer.offline' };

/** Uploads the session; `Transfers` shows the code while the session is marked. */
export function SendButton({ session }: { session: Session }) {
  const { data, update } = useStore();
  const [state, setState] = useState<'idle' | 'busy' | 'offline'>('idle');
  const send = async () => {
    setState('busy');
    const id = await upload({ ...session, startedBy: session.startedBy ?? data.myName });
    if (id) update(setTransfer(session.id, id));
    setState(id ? 'idle' : 'offline');
  };
  return (
    <>
      <button className="ghost" disabled={state === 'busy'} onClick={send}>
        {t('transfer.send')}
      </button>
      {state === 'offline' && (
        <p className="error" role="alert">
          {t('transfer.offline')}
        </p>
      )}
    </>
  );
}

export function PasteDialog({ onClose }: { onClose: () => void }) {
  const [text, setText] = useState('');
  const [bad, setBad] = useState(false);
  return (
    <Dialog title={t('transfer.paste')} onClose={onClose}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const id = idIn(text);
          if (id) location.assign(openPath(id));
          else setBad(true);
        }}
      >
        <label>
          {t('transfer.link')}
          <input
            dir="ltr"
            autoCapitalize="none"
            autoCorrect="off"
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
        </label>
        {bad && <p className="error">{t('transfer.badLink')}</p>}
        <button>{t('transfer.open')}</button>
      </form>
    </Dialog>
  );
}

/** The dialogs of both ends of a move, over whatever screen is open. */
export function Transfers() {
  const { data, update } = useStore();
  const sending = data.sessions.find((s) => s.transfer);
  const [incoming, setIncoming] = useState(() => idIn(new URLSearchParams(location.search).get('transfer') ?? ''));
  const [notice, setNotice] = useState<Key | null>(null);

  const closeIncoming = () => {
    const url = new URL(location.href);
    url.searchParams.delete('transfer');
    history.replaceState(history.state, '', url);
    setIncoming(undefined);
  };

  return (
    <>
      <Sheets>
        {sending && (
          <Outgoing
            key={sending.transfer}
            id={sending.transfer!}
            onEnd={(result) => {
              update(result === 'sent' ? deleteSession(sending.id) : setTransfer(sending.id, undefined));
              if (result !== 'cancelled') setNotice(result === 'sent' ? 'transfer.sent' : 'transfer.expired');
            }}
          />
        )}
      </Sheets>
      <Sheets>{incoming && <Incoming id={incoming} onClose={closeIncoming} />}</Sheets>
      <Sheets>
        {notice && (
          <Dialog title={t(notice)} onClose={() => setNotice(null)}>
            <button onClick={() => setNotice(null)}>{t('common.ok')}</button>
          </Dialog>
        )}
      </Sheets>
    </>
  );
}

/** Blocking, so the session cannot change after it was uploaded. */
function Outgoing({ id, onEnd }: { id: string; onEnd: (result: 'sent' | 'expired' | 'cancelled') => void }) {
  const [copied, setCopied] = useState(false);
  const link = linkFor(id);

  useEffect(() => {
    const timer = setInterval(async () => {
      const { fail } = await download(id);
      if (fail === 'done' || fail === 'gone') {
        clearInterval(timer);
        onEnd(fail === 'done' ? 'sent' : 'expired');
      }
    }, POLL_MS);
    return () => clearInterval(timer);
  }, [id, onEnd]);

  return (
    <Dialog title={t('transfer.title')}>
      <p>{t('transfer.scan')}</p>
      <div
        role="img"
        aria-label={t('transfer.code')}
        className="mx-auto aspect-square w-full max-w-80 overflow-hidden rounded-btn [&>svg]:size-full"
        dangerouslySetInnerHTML={{ __html: qrSVG(link) }}
      />
      <button onClick={async () => setCopied(await shareText(link))}>{t('transfer.share')}</button>
      {copied && <p role="status">{t('transfer.copied')}</p>}
      {/* offline: the server cannot be told, and the link expires by itself */}
      <button className="ghost" onClick={async () => onEnd((await cancel(id)) === 'done' ? 'sent' : 'cancelled')}>
        {t('transfer.cancel')}
      </button>
    </Dialog>
  );
}

function Incoming({ id, onClose }: { id: string; onClose: () => void }) {
  const { data, update } = useStore();
  const navigate = useNavigate();
  const [found, setFound] = useState<{ session?: Session; fail?: Fail }>({});
  const [taking, setTaking] = useState(false);
  const { session, fail } = found;

  useEffect(() => void download(id).then(setFound), [id]);

  const busy = !!session && data.sessions.some((s) => s.status === 'open' || s.id === session.id);
  const accept = async () => {
    setTaking(true);
    const failed = await take(id);
    setTaking(false);
    if (failed) return setFound({ fail: failed });
    update(receiveSession(session!));
    onClose();
    navigate(session!.status === 'open' ? '/session' : `/check/${session!.id}`);
  };

  return (
    <Dialog title={t('transfer.incoming')} onClose={onClose}>
      {fail ? (
        <p className="error">{t(why[fail])}</p>
      ) : !session ? (
        <p>{t('transfer.loading')}</p>
      ) : (
        <>
          {session.startedBy && <p>{t('transfer.startedBy', { name: session.startedBy })}</p>}
          <p>
            {t('transfer.details', {
              room: session.room.name,
              players: session.players.map((p) => p.name).join(t('list.comma')),
            })}
          </p>
          {busy && <p className="error">{t('transfer.busy')}</p>}
          <button className="go" disabled={busy || taking} onClick={accept}>
            {t('transfer.import')}
          </button>
        </>
      )}
    </Dialog>
  );
}
