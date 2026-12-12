import { formatDuration } from './duration';

/**
 * Offset into a recording, as shown before a transcript line: `[MM:SS]` or `[H:MM:SS]`
 * @param ms - offset in milliseconds
 */
export function formatOffset(ms: number): string {
  return `[${formatDuration(ms)}]`;
}

/**
 * Date and time of a session
 * @param epochMs - milliseconds since the Unix epoch
 * @param languageTag - BCP 47 tag such as `id-ID`
 */
export function formatDateTime(epochMs: number, languageTag: string): string {
  return new Intl.DateTimeFormat(languageTag, { dateStyle: 'medium', timeStyle: 'short' }).format(epochMs);
}
