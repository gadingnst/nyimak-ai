import { createStore } from 'swr-global-state';

import createChromeStoragePersistor from '@/packages/libs/SWRGlobalState/ChromeStorage.persistor';

import { DEFAULT_SETTINGS, SETTINGS_KEY } from './defaults';
import type { Settings } from './interface';

/** Settings store shared by every page of the extension, persisted in chrome.storage.local. */
const useSettings = createStore<Settings>({
  key: SETTINGS_KEY,
  initial: DEFAULT_SETTINGS,
  persistor: createChromeStoragePersistor<Settings>()
});

export default useSettings;
