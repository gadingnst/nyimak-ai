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

/**
 * Weekday and date, as in a list: `Kamis, 11 Des`
 * @param epochMs - milliseconds since the Unix epoch
 * @param languageTag - BCP 47 tag such as `id-ID`
 */
export function formatDayDate(epochMs: number, languageTag: string): string {
  return new Intl.DateTimeFormat(languageTag, { weekday: 'long', day: 'numeric', month: 'short' }).format(epochMs);
}

/**
 * Weekday, date and time, as on a session: `Kamis, 11 Des 2025 · 19.00`
 * @param epochMs - milliseconds since the Unix epoch
 * @param languageTag - BCP 47 tag such as `id-ID`
 */
export function formatFullDateTime(epochMs: number, languageTag: string): string {
  const date = new Intl.DateTimeFormat(languageTag, { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' }).format(epochMs);
  const time = new Intl.DateTimeFormat(languageTag, { hour: '2-digit', minute: '2-digit' }).format(epochMs);
  return `${date} · ${time}`;
}
