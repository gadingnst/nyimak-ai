import { useEffect, useState } from 'react';
import { type Browser, browser } from 'wxt/browser';

/**
 * The tab the panel records: the active tab of the panel's window, or the one named by `?tabId=`
 * when the panel page is opened in a tab of its own. Follows tab switches and title changes.
 */
function useTargetTab(): Browser.tabs.Tab | undefined {
  const [tab, setTab] = useState<Browser.tabs.Tab>();

  useEffect(() => {
    const fixedId = Number(new URLSearchParams(location.search).get('tabId')) || undefined;
    const read = () => {
      const query = fixedId !== undefined
        ? browser.tabs.get(fixedId)
        : browser.tabs.query({ active: true, currentWindow: true }).then(([active]) => active);
      query.then(setTab).catch(() => setTab(undefined));
    };
    read();
    const onActivated = () => read();
    const onUpdated = (_id: number, info: Browser.tabs.OnUpdatedInfo) => {
      if (info.title !== undefined || info.url !== undefined) read();
    };
    browser.tabs.onActivated.addListener(onActivated);
    browser.tabs.onUpdated.addListener(onUpdated);
    return () => {
      browser.tabs.onActivated.removeListener(onActivated);
      browser.tabs.onUpdated.removeListener(onUpdated);
    };
  }, []);

  return tab;
}

export default useTargetTab;
