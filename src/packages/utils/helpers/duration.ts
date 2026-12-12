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
