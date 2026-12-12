/**
 * Size in the largest unit that keeps it above one: `87 MB`, `640 KB`
 * @param bytes - size in bytes
 * @param languageTag - BCP 47 tag for the decimal separator
 */
export function formatBytes(bytes: number, languageTag = 'id-ID'): string {
  const units = ['B', 'KB', 'MB', 'GB'];
  let value = Math.max(0, bytes);
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit += 1;
  }
  const digits = value < 10 && unit > 0 ? 1 : 0;
  return `${new Intl.NumberFormat(languageTag, { maximumFractionDigits: digits }).format(value)} ${units[unit]}`;
}
