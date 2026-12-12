import getDatabase from './database';

export interface StorageUsage {
  sessions: number;
  /** Bytes of saved audio. */
  bytes: number;
}

/** How many sessions are kept, and how much audio they hold. */
export async function getStorageUsage(): Promise<StorageUsage> {
  const database = await getDatabase();
  const sessions = await database.getAll('sessions');
  return { sessions: sessions.length, bytes: sessions.reduce((total, session) => total + (session.sizeBytes ?? 0), 0) };
}
