import { browser } from 'wxt/browser';

import { DEFAULT_SETTINGS, SETTINGS_KEY } from './defaults';
import type { Settings } from './interface';

/** Settings as stored, for contexts without React (the background service worker). */
async function readSettings(): Promise<Settings> {
  const items = await browser.storage.local.get(SETTINGS_KEY);
  return { ...DEFAULT_SETTINGS, ...(items[SETTINGS_KEY] as Partial<Settings> | undefined) };
}

export default readSettings;
