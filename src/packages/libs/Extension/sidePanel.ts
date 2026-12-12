import { browser } from 'wxt/browser';

/** Clicking the toolbar button opens the side panel. */
export function openSidePanelOnActionClick() {
  void browser.sidePanel.setPanelBehavior({ openPanelOnActionClick: true });
}
