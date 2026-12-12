function pad(value: number): string {
  return String(value).padStart(2, '0');
}

/**
 * Formats a duration as `MM:SS`, or `H:MM:SS` from one hour
 * @param ms - duration in milliseconds
 */
export function formatDuration(ms: number): string {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const minutesAndSeconds = `${pad(minutes)}:${pad(seconds)}`;
  return hours > 0 ? `${hours}:${minutesAndSeconds}` : minutesAndSeconds;
}

export interface DurationUnits {
  hours: string;
  minutes: string;
  seconds: string;
}

/**
 * Duration in words, as on a session card: `1 j 32 m`, `47 m`, `35 d` with Indonesian units
 * @param ms - duration in milliseconds
 * @param units - the unit abbreviations, from a locales file
 */
export function formatDurationShort(ms: number, units: DurationUnits): string {
  const totalSeconds = Math.max(0, Math.round(ms / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  if (hours > 0) return `${hours} ${units.hours} ${minutes} ${units.minutes}`;
  if (minutes > 0) return `${minutes} ${units.minutes}`;
  return `${totalSeconds} ${units.seconds}`;
}
