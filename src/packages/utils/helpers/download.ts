/**
 * Saves text as a file through the browser's download
 * @param filename - file name with extension
 * @param content - file content
 * @param mimeType - such as `text/markdown`
 */
export function downloadTextFile(filename: string, content: string, mimeType: string): void {
  const url = URL.createObjectURL(new Blob([content], { type: `${mimeType};charset=utf-8` }));
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}
