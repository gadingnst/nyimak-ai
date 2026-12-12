import { GEMINI_MODELS } from '@/configs/gemini';
import useLanguage from '@/packages/libs/I18n/useLanguage';
import useSettings from '@/packages/libs/Settings/useSettings';

import settingsLocales from '../Settings.locales';

function ModelSelect() {
  const content = settingsLocales(useLanguage());
  const [settings, setSettings] = useSettings();

  return (
    <div className="fieldset">
      <label htmlFor="gemini-model" className="fieldset-legend">{content.modelLabel}</label>
      <select
        id="gemini-model"
        className="select w-full"
        value={settings.model}
        onChange={event => setSettings(current => ({ ...current, model: event.target.value }))}
      >
        {GEMINI_MODELS.map(model => (
          <option key={model.id} value={model.id}>{model.label}</option>
        ))}
      </select>
      <p className="label">{content.modelHint}</p>
    </div>
  );
}

export default ModelSelect;
