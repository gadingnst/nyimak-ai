import { browser } from 'wxt/browser';

import { RECORDER_OFFSCREEN_PATH } from '@/configs/recorder';

/**
 * Stream id for the audio of a tab, handed to the offscreen document. Chrome allows it once the user
 * has invoked the extension on that tab (the toolbar button that opens the side panel).
 * @param tabId - the tab to record
 */
export async function getTabStreamId(tabId: number): Promise<string> {
  return browser.tabCapture.getMediaStreamId({ targetTabId: tabId });
}

async function hasOffscreenDocument(): Promise<boolean> {
  const contexts = await browser.runtime.getContexts({
    contextTypes: [browser.runtime.ContextType.OFFSCREEN_DOCUMENT],
    documentUrls: [browser.runtime.getURL(RECORDER_OFFSCREEN_PATH)]
  });
  return contexts.length > 0;
}

let creating: Promise<void> | null = null;

/** Opens the offscreen document (RECORDER_OFFSCREEN_PATH) unless it is already open. */
export async function ensureOffscreenDocument(): Promise<void> {
  if (await hasOffscreenDocument()) return;
  creating ??= browser.offscreen.createDocument({
    url: RECORDER_OFFSCREEN_PATH,
    reasons: [browser.offscreen.Reason.USER_MEDIA],
    justification: 'Record the tab and microphone audio of a lecture or meeting, then transcribe it.'
  }).finally(() => {
    creating = null;
  });
  await creating;
}

/** Closes the offscreen document once nothing runs in it. */
export async function closeOffscreenDocument(): Promise<void> {
  if (await hasOffscreenDocument()) {
    await browser.offscreen.closeDocument();
  }
}
