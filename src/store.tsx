import { t } from './i18n';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { revise } from './lib/session';
import { load, parseBackup, save, KEY } from './lib/storage';
import { timerFor } from './lib/timer';
import type { Data, Session } from './lib/types';

type Store = {
  data: Data;
  update: (fn: (d: Data) => Data) => void;
  updateSession: (id: string, fn: (s: Session) => Session) => void;
};

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState(load);
  const [unsaved, setUnsaved] = useState(false);
  // only storage knows whether the write worked, so this state has to come from the effect
  // oxlint-disable-next-line react/set-state-in-effect
  useEffect(() => setUnsaved(!save(data)), [data]);
  // the Android app keeps the running timer in the notification panel
  useEffect(() => {
    // written out, not imported: only then does the web build drop the import
    if (import.meta.env.MODE === 'native')
      import('./lib/nativeTimer').then((m) => m.syncTimer(timerFor(data.sessions)));
  }, [data]);
  // the installed app and a browser tab share storage: take the other one's save, or ours would overwrite it
  useEffect(() => {
    const sync = (e: StorageEvent) => {
      if (e.key === KEY && e.newValue) setData(parseBackup(e.newValue));
    };
    addEventListener('storage', sync);
    return () => removeEventListener('storage', sync);
  }, []);
  // ask the browser not to evict our data under storage pressure
  useEffect(() => void navigator.storage?.persist?.(), []);
  const updateSession: Store['updateSession'] = (id, fn) =>
    setData((d) => ({ ...d, sessions: d.sessions.map((s) => (s.id === id ? revise(s, fn) : s)) }));
  return (
    <Ctx value={{ data, update: setData, updateSession }}>
      {unsaved && (
        <p className="error" role="alert">
          {t('store.unsaved')}
        </p>
      )}
      {children}
    </Ctx>
  );
}

export const useStore = () => useContext(Ctx)!;
