import { DEFAULT_LANGUAGE } from '@/packages/libs/I18n/utils';

import type { Settings } from './interface';

/** Key of the settings in chrome.storage.local (swr-global-state stores a string key as is). */
export const SETTINGS_KEY = 'nyimak:settings';

export const DEFAULT_SETTINGS: Settings = {
  baseUrl: '',
  apiKey: '',
  transcriptionModel: '',
  summaryModel: '',
  language: DEFAULT_LANGUAGE
};

/** Whether the settings are enough to process a recording. */
export function isConfigured(settings: Settings): boolean {
  return Boolean(settings.baseUrl.trim() && settings.apiKey.trim() && settings.transcriptionModel && settings.summaryModel);
}
