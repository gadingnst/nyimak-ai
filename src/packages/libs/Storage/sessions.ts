import getDatabase from './database';
import type { SessionRecord } from './interface';

/**
 * Sessions, newest first
 * @param limit - at most this many
 */
export async function listSessions(limit?: number): Promise<SessionRecord[]> {
  const database = await getDatabase();
  const sessions = await database.getAllFromIndex('sessions', 'by-createdAt');
  const newestFirst = sessions.reverse();
  return limit === undefined ? newestFirst : newestFirst.slice(0, limit);
}

export async function getSession(id: string): Promise<SessionRecord | undefined> {
  const database = await getDatabase();
  return database.get('sessions', id);
}

export async function saveSession(session: SessionRecord): Promise<void> {
  const database = await getDatabase();
  await database.put('sessions', session);
}

/**
 * Changes some fields of a stored session, in one transaction
 * @param id - session id
 * @param patch - the fields to change
 * @returns the session as stored now
 * @throws when there is no such session
 */
export async function updateSession(id: string, patch: Partial<Omit<SessionRecord, 'id'>>): Promise<SessionRecord> {
  const database = await getDatabase();
  const transaction = database.transaction('sessions', 'readwrite');
  const current = await transaction.store.get(id);
  if (!current) {
    transaction.abort();
    throw new Error(`No session ${id}`);
  }
  const next = { ...current, ...patch };
  await transaction.store.put(next);
  await transaction.done;
  return next;
}

/** Deletes a session together with its audio. */
export async function deleteSession(id: string): Promise<void> {
  const database = await getDatabase();
  const transaction = database.transaction(['sessions', 'audio'], 'readwrite');
  await Promise.all([
    transaction.objectStore('sessions').delete(id),
    transaction.objectStore('audio').delete(id),
    transaction.done
  ]);
}
