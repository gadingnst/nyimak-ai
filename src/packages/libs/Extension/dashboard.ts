import { browser } from 'wxt/browser';

/**
 * Address of a dashboard route, to open in a tab
 * @param path - route such as `/session/abc` or `/settings`
 */
export function getDashboardUrl(path = '/'): string {
  return `${browser.runtime.getURL('/dashboard.html')}#${path}`;
}
