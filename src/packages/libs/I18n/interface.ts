/**
 * Languages of the interface. Adding one (for example `en = 'en_US'`) makes TypeScript flag
 * every `*.locales.ts` until it has a text for the new language.
 */
export enum I18n {
  id = 'id_ID'
}

export type I18nLocales = keyof typeof I18n;
