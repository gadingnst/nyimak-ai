import useSettings from '@/packages/libs/Settings/useSettings';

import type { I18nLocales } from './interface';
import { DEFAULT_LANGUAGE, isValidLanguage } from './utils';

/**
 * Language of the interface, from the settings store
 * @returns language code, `id` until the settings say otherwise
 */
function useLanguage(): I18nLocales {
  const [settings] = useSettings();
  return isValidLanguage(settings.language) ? settings.language : DEFAULT_LANGUAGE;
}

export default useLanguage;
