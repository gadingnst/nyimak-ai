import type { I18nLocales } from '@/packages/libs/I18n/interface';

export interface Settings {
  /** OpenAI-compatible endpoint up to the version, such as `https://api.openai.com/v1`. */
  baseUrl: string;
  /** The user's own key. Kept in chrome.storage.local on this device, sent only to `baseUrl`. */
  apiKey: string;
  /** Model that takes `input_audio`, for the transcript. */
  transcriptionModel: string;
  /** Model for the summary. */
  summaryModel: string;
  language: I18nLocales;
}
