/**
 * Capture steps run by the background service worker. Stubs until recording is implemented.
 */

/**
 * Stream id for the audio of a tab, handed to the offscreen document.
 * TODO(recording): `browser.tabCapture.getMediaStreamId({ targetTabId: tabId })`; needs the user's
 * gesture on the extension (toolbar button or side panel) for that tab.
 */
export async function getTabStreamId(_tabId: number): Promise<string> {
  throw new Error('Tab capture is not implemented yet');
}

/**
 * Opens the offscreen document (RECORDER_OFFSCREEN_PATH) unless it is already open.
 * TODO(recording): `browser.offscreen.createDocument({ url, reasons: ['USER_MEDIA'], justification })`,
 * guarded by `browser.runtime.getContexts({ contextTypes: ['OFFSCREEN_DOCUMENT'] })`.
 */
export async function ensureOffscreenDocument(): Promise<void> {
  throw new Error('Offscreen document is not implemented yet');
}

/**
 * Closes the offscreen document after a recording.
 * TODO(recording): `browser.offscreen.closeDocument()`.
 */
export async function closeOffscreenDocument(): Promise<void> {
  throw new Error('Offscreen document is not implemented yet');
}
