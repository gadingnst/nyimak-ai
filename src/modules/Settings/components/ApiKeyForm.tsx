import { Eye, EyeOff } from 'lucide-react';
import { type FormEvent, useState } from 'react';

import type { Nullable } from '@/@types/global';
import { GEMINI_API_KEY_URL } from '@/configs/gemini';
import Button from '@/packages/components/base/Buttons/Button';
import useLanguage from '@/packages/libs/I18n/useLanguage';
import useSettings from '@/packages/libs/Settings/useSettings';

import settingsLocales from '../Settings.locales';

function ApiKeyForm() {
  const content = settingsLocales(useLanguage());
  const [settings, setSettings] = useSettings();
  const [draft, setDraft] = useState<Nullable<string>>(null);
  const [isVisible, setVisible] = useState(false);
  const [isSaved, setSaved] = useState(false);
  const value = draft ?? settings.apiKey;

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    setSettings(current => ({ ...current, apiKey: value.trim() }));
    setDraft(null);
    setSaved(true);
  };

  return (
    <form className="fieldset" onSubmit={onSubmit}>
      <label htmlFor="gemini-api-key" className="fieldset-legend">{content.apiKeyLabel}</label>
      <div className="join w-full">
        <input
          id="gemini-api-key"
          type={isVisible ? 'text' : 'password'}
          className="input join-item w-full"
          autoComplete="off"
          spellCheck={false}
          placeholder={content.apiKeyPlaceholder}
          value={value}
          onChange={event => {
            setDraft(event.target.value);
            setSaved(false);
          }}
        />
        <Button
          variant="outline"
          className="join-item"
          aria-label={isVisible ? content.hideKey : content.showKey}
          icon={isVisible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          onClick={() => setVisible(visible => !visible)}
        />
        <Button type="submit" className="join-item">{content.save}</Button>
      </div>
      <p className="label whitespace-normal">{content.apiKeyHint}</p>
      <div className="flex items-center justify-between">
        <a href={GEMINI_API_KEY_URL} target="_blank" rel="noreferrer" className="link link-primary text-sm">
          {content.apiKeyGet}
        </a>
        {isSaved && <span className="text-sm text-success">{content.saved}</span>}
      </div>
    </form>
  );
}

export default ApiKeyForm;
