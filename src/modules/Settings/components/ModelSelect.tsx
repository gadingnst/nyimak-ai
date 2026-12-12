import useLanguage from '@/packages/libs/I18n/useLanguage';

import settingsLocales from '../Settings.locales';

export interface ModelSelectProps {
  id: string;
  label: string;
  value: string;
  models: string[];
  onChange: (model: string) => void;
}

/** A model picker; the saved model stays listed even before the list is loaded. */
function ModelSelect(_props: ModelSelectProps) {
  const { id, label, value, models, onChange } = _props;
  const content = settingsLocales(useLanguage());
  const options = value && !models.includes(value) ? [value, ...models] : models;

  return (
    <label htmlFor={id} className="flex flex-col gap-1.5">
      <span className="text-sm font-semibold">{label}</span>
      <select
        id={id}
        data-testid={id}
        className="select w-full rounded-field border-base-300 bg-base-200"
        value={value}
        onChange={event => onChange(event.target.value)}
      >
        <option value="" disabled>{content.chooseModel}</option>
        {options.map(model => <option key={model} value={model}>{model}</option>)}
      </select>
    </label>
  );
}

export default ModelSelect;
