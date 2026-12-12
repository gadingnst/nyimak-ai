import { unstable_serialize } from 'swr';
import type { StatePersistor } from 'swr-global-state';
import { type Browser, browser } from 'wxt/browser';

type StorageAreaName = 'local' | 'session' | 'sync';

/**
 * swr-global-state persistor on `chrome.storage`, as in the library's README. The side panel and
 * the dashboard are separate pages with their own SWR cache; `subscribe` follows
 * `storage.onChanged`, so a change made in one shows in the other.
 * @param areaName - storage area, `local` by default
 */
function createChromeStoragePersistor<T>(areaName: StorageAreaName = 'local'): StatePersistor<T> {
  const area = browser.storage[areaName];
  return {
    async onGet(key) {
      const name = unstable_serialize(key);
      const items = await area.get(name);
      return items[name] as T;
    },
    async onSet(key, data) {
      await area.set({ [unstable_serialize(key)]: data });
    },
    subscribe(key, onChange) {
      const name = unstable_serialize(key);
      const listener = (changes: Record<string, Browser.storage.StorageChange>, changedArea: string) => {
        if (changedArea === areaName && name in changes) {
          onChange(changes[name]?.newValue as T | undefined);
        }
      };
      browser.storage.onChanged.addListener(listener);
      return () => browser.storage.onChanged.removeListener(listener);
    }
  };
}

export default createChromeStoragePersistor;
