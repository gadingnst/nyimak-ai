import type { I18nLocales } from '@/packages/libs/I18n/interface';

export interface Settings {
  /** The user's own Gemini API key. Kept in chrome.storage.local on this device. */
  apiKey: string;
  /** Gemini model id, one of `GEMINI_MODELS`. */
  model: string;
  language: I18nLocales;
}
