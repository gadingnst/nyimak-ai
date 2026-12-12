import { Mic, MonitorSpeaker } from 'lucide-react';

import useLanguage from '@/packages/libs/I18n/useLanguage';
import type { RecordingSources } from '@/packages/libs/Recorder/interface';

import recorderLocales from '../Recorder.locales';

export interface SourceToggleProps {
  sources: RecordingSources;
  disabled?: boolean;
  onChange: (sources: RecordingSources) => void;
}

function SourceToggle(_props: SourceToggleProps) {
  const { sources, disabled = false, onChange } = _props;
  const content = recorderLocales(useLanguage());

  return (
    <fieldset className="fieldset rounded-box border border-base-300 p-3">
      <legend className="fieldset-legend">{content.sources}</legend>
      <label className="label justify-between">
        <span className="flex items-center gap-2 text-base-content">
          <MonitorSpeaker className="h-4 w-4" />
          {content.sourceTab}
        </span>
        <input
          type="checkbox"
          className="toggle toggle-primary"
          checked={sources.tab}
          disabled={disabled}
          onChange={event => onChange({ ...sources, tab: event.target.checked })}
        />
      </label>
      <label className="label justify-between">
        <span className="flex items-center gap-2 text-base-content">
          <Mic className="h-4 w-4" />
          {content.sourceMic}
        </span>
        <input
          type="checkbox"
          className="toggle toggle-primary"
          checked={sources.mic}
          disabled={disabled}
          onChange={event => onChange({ ...sources, mic: event.target.checked })}
        />
      </label>
    </fieldset>
  );
}

export default SourceToggle;
