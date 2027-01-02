import { appPath, native, site } from './native';
import { parseSession } from './storage';
import type { Session } from './types';

/** `done`: the other phone has it. `gone`: the link expired or was cancelled. `offline`: could not ask. */
export type Fail = 'done' | 'gone' | 'offline';

async function call(method: 'GET' | 'POST' | 'DELETE', id = '', body?: string) {
  let res: Response;
  try {
    res = await fetch(`${native ? site() : ''}/api/transfer${id && `?id=${id}`}`, { method, ...(body && { body }) });
    if (res.ok) return { value: (await res.json()) as unknown };
  } catch {
    return { fail: 'offline' as Fail };
  }
  return { fail: (res.status === 410 ? 'done' : res.status === 404 ? 'gone' : 'offline') as Fail };
}

/** The new link's id, or null when the server cannot be reached. */
export async function upload(session: Session) {
  const { value } = await call('POST', '', JSON.stringify({ ...session, transfer: undefined }));
  return (value as { id: string } | undefined)?.id ?? null;
}

export async function download(id: string): Promise<{ session?: Session; fail?: Fail }> {
  const { value, fail } = await call('GET', id);
  if (fail) return { fail };
  try {
    return { session: parseSession(value) };
  } catch {
    return { fail: 'gone' };
  }
}

export const take = async (id: string) => (await call('POST', id)).fail;
export const cancel = async (id: string) => (await call('DELETE', id)).fail;

export const linkFor = (id: string) => `${site()}/app/?transfer=${id}`;
/** The same link, opened in this app instead of a browser. */
export const openPath = (id: string) => `${appPath === '/' ? '' : appPath}/?transfer=${id}`;
/** Finds the id in a pasted link or message. */
export const idIn = (text: string) => text.match(/[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}/i)?.[0].toLowerCase();
