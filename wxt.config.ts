import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'wxt';

// See https://wxt.dev/api/reference/wxt/interfaces/inlineconfig.html
export default defineConfig({
  srcDir: 'src',
  modules: ['@wxt-dev/module-react'],
  // Explicit imports everywhere (`wxt/browser`, `wxt/utils/...`), no auto-imported globals.
  imports: false,
  manifest: {
    name: 'Nyimak AI',
    description: 'Rekam, transkripsi, dan rangkum kuliah atau rapat daring dengan API AI pilihanmu.',
    // chrome.tabCapture.getMediaStreamId from the service worker needs Chrome 116.
    minimum_chrome_version: '116',
    permissions: ['sidePanel', 'tabCapture', 'offscreen', 'storage'],
    // The API's Base URL is the user's choice, so requests may go to any host; this also lets the
    // side panel read the recorded tab's title for the session.
    host_permissions: ['<all_urls>'],
    // The toolbar button opens the side panel (see packages/libs/Extension/sidePanel.ts).
    action: {
      default_title: 'Buka Nyimak AI'
    }
  },
  vite: () => ({
    plugins: [tailwindcss()]
  })
});
