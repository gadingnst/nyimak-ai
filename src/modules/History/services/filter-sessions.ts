import type { SessionRecord } from '@/packages/libs/Storage/interface';

/**
 * Sessions whose title, transcript or summary holds every word of the query, case-insensitive
 * @param sessions - all sessions
 * @param query - what the user typed
 */
export function filterSessions(sessions: SessionRecord[], query: string): SessionRecord[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return sessions;
  return sessions.filter(session => {
    const haystack = [
      session.title,
      ...session.transcript.map(segment => segment.text),
      ...(session.summary?.keyPoints ?? []),
      ...(session.summary?.decisions ?? []),
      ...(session.summary?.tasks.map(task => task.text) ?? [])
    ].join('\n').toLowerCase();
    return words.every(word => haystack.includes(word));
  });
}
