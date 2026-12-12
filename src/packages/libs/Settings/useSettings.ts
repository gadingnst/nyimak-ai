import { createStore } from 'swr-global-state';

import { GEMINI_DEFAULT_MODEL } from '@/configs/gemini';
import { DEFAULT_LANGUAGE } from '@/packages/libs/I18n/utils';
import createChromeStoragePersistor from '@/packages/libs/SWRGlobalState/ChromeStorage.persistor';

import type { Settings } from './interface';

export const SETTINGS_KEY = 'nyimak:settings';

export const DEFAULT_SETTINGS: Settings = {
  apiKey: '',
  model: GEMINI_DEFAULT_MODEL,
  language: DEFAULT_LANGUAGE
};

/** Settings store shared by every page of the extension, persisted in chrome.storage.local. */
const useSettings = createStore<Settings>({
  key: SETTINGS_KEY,
  initial: DEFAULT_SETTINGS,
  persistor: createChromeStoragePersistor<Settings>()
});

export default useSettings;
