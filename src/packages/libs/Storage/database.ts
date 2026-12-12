import { type DBSchema, type IDBPDatabase, openDB } from 'idb';

import type { AudioRecord, SessionRecord } from './interface';

interface NyimakDatabase extends DBSchema {
  sessions: {
    key: string;
    value: SessionRecord;
    indexes: { 'by-createdAt': number; };
  };
  audio: {
    key: string;
    value: AudioRecord;
  };
}

const DATABASE_NAME = 'nyimak-ai';
const DATABASE_VERSION = 1;

let databasePromise: Promise<IDBPDatabase<NyimakDatabase>> | null = null;

/**
 * IndexedDB of the extension's origin, shared by the side panel, the dashboard and the offscreen document
 * @returns the opened database
 */
function getDatabase(): Promise<IDBPDatabase<NyimakDatabase>> {
  databasePromise ??= openDB<NyimakDatabase>(DATABASE_NAME, DATABASE_VERSION, {
    upgrade(database) {
      const sessions = database.createObjectStore('sessions', { keyPath: 'id' });
      sessions.createIndex('by-createdAt', 'createdAt');
      database.createObjectStore('audio', { keyPath: 'sessionId' });
    }
  });
  return databasePromise;
}

export default getDatabase;
