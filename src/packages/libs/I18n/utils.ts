import { I18n, type I18nLocales } from './interface';

export const DEFAULT_LANGUAGE: I18nLocales = 'id';

export function getAvailableLanguages(): I18nLocales[] {
  return Object.keys(I18n) as I18nLocales[];
}

export function isValidLanguage(lang?: string | null): lang is I18nLocales {
  if (!lang) return false;
  return getAvailableLanguages().includes(lang as I18nLocales);
}

/**
 * BCP 47 tag of a language, for `Intl` formatters
 * @param lang - language code (`id`)
 * @returns tag such as `id-ID`
 */
export function getLanguageTag(lang: I18nLocales): string {
  return I18n[lang].replace('_', '-');
}
