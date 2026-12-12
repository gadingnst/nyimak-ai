import getDatabase from './database';
import type { AudioRecord } from './interface';

export async function saveAudio(audio: AudioRecord): Promise<void> {
  const database = await getDatabase();
  await database.put('audio', audio);
}

export async function getAudio(sessionId: string): Promise<AudioRecord | undefined> {
  const database = await getDatabase();
  return database.get('audio', sessionId);
}
