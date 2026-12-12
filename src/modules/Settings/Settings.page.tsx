import { CircleCheck, CircleX, Eye, EyeOff, KeyRound, Lock, PlugZap, SlidersHorizontal } from 'lucide-react';
import { type FormEvent, useState } from 'react';

import { AI_BASE_URL_PLACEHOLDER } from '@/configs/ai';
import useLanguage from '@/packages/libs/I18n/useLanguage';
import { getLanguageTag } from '@/packages/libs/I18n/utils';
import useSettings from '@/packages/libs/Settings/useSettings';

import ModelSelect from './components/ModelSelect';
import useConnectionCheck from './hooks/useConnectionCheck';
import { pickDefaultModel } from './services/pick-default-model';
import settingsLocales from './Settings.locales';

function SettingsPage() {
  const language = useLanguage();
  const content = settingsLocales(language);
  const [settings, setSettings] = useSettings();
  const { check, run } = useConnectionCheck();
  const [baseUrl, setBaseUrl] = useState<string | null>(null);
  const [apiKey, setApiKey] = useState<string | null>(null);
  const [isKeyVisible, setKeyVisible] = useState(false);
  const [missing, setMissing] = useState(false);
  const baseUrlValue = baseUrl ?? settings.baseUrl;
  const apiKeyValue = apiKey ?? settings.apiKey;
  const models = check.state === 'valid' ? check.models : [];

  const onSubmit = async(event: FormEvent) => {
    event.preventDefault();
    const connection = { baseUrl: baseUrlValue.trim().replace(/\/+$/, ''), apiKey: apiKeyValue.trim() };
    if (!connection.baseUrl || !connection.apiKey) {
      setMissing(true);
      return;
    }
    setMissing(false);
    setSettings(current => ({ ...current, ...connection }));
    setBaseUrl(null);
    setApiKey(null);
    const found = await run(connection);
    if (found) {
      setSettings(current => ({
        ...current,
        transcriptionModel: found.includes(current.transcriptionModel) ? current.transcriptionModel : pickDefaultModel(found, 'transcription'),
        summaryModel: found.includes(current.summaryModel) ? current.summaryModel : pickDefaultModel(found, 'summary')
      }));
    }
  };

  return (
    <div className="px-10 py-8">
      <h1 className="font-display text-[34px] font-semibold leading-tight">{content.pageTitle}</h1>
      <p className="text-ink-soft">{content.pageHint}</p>
      <div className="mt-7 grid max-w-[760px] gap-5">
        <section className="rounded-box border border-base-300 bg-base-100 p-6 shadow-soft">
          <div className="flex items-start gap-4">
            <span className="grid size-11 shrink-0 place-items-center rounded-[0.9rem] bg-peach"><KeyRound className="size-5" /></span>
            <form className="flex flex-1 flex-col gap-4" onSubmit={event => void onSubmit(event)}>
              <div>
                <h2 className="font-display text-xl font-semibold">{content.connectionTitle}</h2>
                <p className="text-sm text-ink-soft">{content.connectionHint}</p>
              </div>
              <label htmlFor="base-url" className="flex flex-col gap-1.5">
                <span className="text-sm font-semibold">{content.baseUrlLabel}</span>
                <input
                  id="base-url"
                  data-testid="base-url"
                  type="url"
                  className="input w-full rounded-field border-base-300 bg-base-200 font-mono"
                  placeholder={AI_BASE_URL_PLACEHOLDER}
                  spellCheck={false}
                  autoComplete="off"
                  value={baseUrlValue}
                  onChange={event => setBaseUrl(event.target.value)}
                />
                <span className="text-xs text-ink-soft">{content.baseUrlHint}</span>
              </label>
              <label htmlFor="api-key" className="flex flex-col gap-1.5">
                <span className="text-sm font-semibold">{content.apiKeyLabel}</span>
                <span className="input w-full rounded-field border-base-300 bg-base-200 font-mono">
                  <input
                    id="api-key"
                    data-testid="api-key"
                    type={isKeyVisible ? 'text' : 'password'}
                    placeholder={content.apiKeyPlaceholder}
                    spellCheck={false}
                    autoComplete="off"
                    value={apiKeyValue}
                    onChange={event => setApiKey(event.target.value)}
                  />
                  <button
                    type="button"
                    className="btn btn-circle btn-ghost btn-sm"
                    aria-label={isKeyVisible ? content.hideKey : content.showKey}
                    onClick={() => setKeyVisible(visible => !visible)}
                  >
                    {isKeyVisible ? <EyeOff className="size-[18px]" /> : <Eye className="size-[18px]" />}
                  </button>
                </span>
              </label>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  data-testid="check-connection"
                  disabled={check.state === 'checking'}
                  className="btn h-10 rounded-full border-2 border-ink bg-primary px-6 font-semibold text-primary-content shadow-pop"
                >
                  {check.state === 'checking' ? <span className="loading loading-spinner loading-sm" /> : <PlugZap className="size-4" />}
                  {check.state === 'checking' ? content.checking : content.check}
                </button>
                {missing && <span className="text-sm text-coral-ink">{content.missingFields}</span>}
              </div>
              {check.state === 'valid' && (
                <p data-testid="connection-status" data-state="valid" className="flex items-center gap-1.5 text-sm font-semibold text-accent-content">
                  <CircleCheck className="size-4 text-[#2F8A5F]" />
                  {content.saved} · {content.valid}, {check.models.length} {content.validModels} · {content.checkedAt}{' '}
                  {new Intl.DateTimeFormat(getLanguageTag(language), { timeStyle: 'short' }).format(check.checkedAt)}
                </p>
              )}
              {check.state === 'invalid' && (
                <p data-testid="connection-status" data-state="invalid" className="flex items-start gap-1.5 text-sm font-semibold text-coral-ink">
                  <CircleX className="mt-0.5 size-4 shrink-0" />
                  <span>{content.invalid} {check.message}</span>
                </p>
              )}
            </form>
          </div>
        </section>

        <section className="rounded-box border border-base-300 bg-base-100 p-6 shadow-soft">
          <div className="flex items-start gap-4">
            <span className="grid size-11 shrink-0 place-items-center rounded-[0.9rem] bg-lilac"><SlidersHorizontal className="size-5" /></span>
            <div className="flex flex-1 flex-col gap-4">
              <div>
                <h2 className="font-display text-xl font-semibold">{content.modelsTitle}</h2>
                <p className="text-sm text-ink-soft">{content.modelsHint}</p>
              </div>
              <ModelSelect
                id="transcription-model"
                label={content.transcriptionModel}
                value={settings.transcriptionModel}
                models={models}
                onChange={transcriptionModel => setSettings(current => ({ ...current, transcriptionModel }))}
              />
              <ModelSelect
                id="summary-model"
                label={content.summaryModel}
                value={settings.summaryModel}
                models={models}
                onChange={summaryModel => setSettings(current => ({ ...current, summaryModel }))}
              />
              {models.length === 0 && <p className="text-xs text-ink-soft">{content.checkFirst}</p>}
            </div>
          </div>
        </section>

        <p className="flex items-center gap-2 text-sm text-ink-soft"><Lock className="size-4" />{content.privacy}</p>
      </div>
    </div>
  );
}

export default SettingsPage;
