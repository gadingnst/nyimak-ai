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
    description: 'Rekam, transkripsi, dan rangkum kuliah atau rapat daring dengan Gemini.',
    // chrome.tabCapture.getMediaStreamId from the service worker needs Chrome 116.
    minimum_chrome_version: '116',
    permissions: ['sidePanel', 'tabCapture', 'offscreen', 'storage'],
    // The toolbar button opens the side panel (see packages/libs/Extension/sidePanel.ts).
    action: {
      default_title: 'Buka Nyimak AI'
    }
  },
  vite: () => ({
    plugins: [tailwindcss()]
  })
});
