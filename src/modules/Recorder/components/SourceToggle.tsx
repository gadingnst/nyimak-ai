import { AppWindow, Mic } from 'lucide-react';
import type { ReactNode } from 'react';

import cn from '@/designs/utils/cn';
import useLanguage from '@/packages/libs/I18n/useLanguage';
import type { RecordingSources } from '@/packages/libs/Recorder/interface';

import recorderLocales from '../Recorder.locales';

interface SourceRowProps {
  icon: ReactNode;
  label: string;
  hint: string;
  checked: boolean;
  disabled: boolean;
  testId: string;
  onChange: (checked: boolean) => void;
}

function SourceRow(_props: SourceRowProps) {
  const { icon, label, hint, checked, disabled, testId, onChange } = _props;
  return (
    <label className={cn(['flex items-center gap-3 rounded-field bg-base-100 px-3 py-2.5 shadow-soft', disabled && 'opacity-70'])}>
      <span className={cn(['grid size-9 place-items-center rounded-[0.8rem]', checked ? 'bg-mint' : 'bg-base-200'])}>{icon}</span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold">{label}</span>
        <span className="block truncate text-xs text-ink-soft">{hint}</span>
      </span>
      <input
        type="checkbox"
        data-testid={testId}
        className="toggle toggle-success"
        checked={checked}
        disabled={disabled}
        aria-label={label}
        onChange={event => onChange(event.target.checked)}
      />
    </label>
  );
}

export interface SourceToggleProps {
  sources: RecordingSources;
  disabled?: boolean;
  /** Shown under "Audio tab" while recording: host and title of the tab. */
  tabDetail?: string;
  onChange: (sources: RecordingSources) => void;
}

function SourceToggle(_props: SourceToggleProps) {
  const { sources, disabled = false, tabDetail, onChange } = _props;
  const content = recorderLocales(useLanguage());

  return (
    <section className="flex flex-col gap-2">
      <h2 className="font-display text-base font-semibold">{content.sources}</h2>
      <SourceRow
        icon={<AppWindow className="size-[18px]" />}
        label={content.sourceTab}
        hint={disabled ? (sources.tab ? tabDetail ?? content.sourceTabHint : content.sourceOff) : content.sourceTabHint}
        checked={sources.tab}
        disabled={disabled}
        testId="source-tab"
        onChange={tab => onChange({ ...sources, tab })}
      />
      <SourceRow
        icon={<Mic className="size-[18px]" />}
        label={content.sourceMic}
        hint={disabled ? (sources.mic ? content.sourceMicActive : content.sourceOff) : content.sourceMicHint}
        checked={sources.mic}
        disabled={disabled}
        testId="source-mic"
        onChange={mic => onChange({ ...sources, mic })}
      />
    </section>
  );
}

export default SourceToggle;
