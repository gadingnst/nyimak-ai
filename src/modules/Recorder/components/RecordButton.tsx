import useLanguage from '@/packages/libs/I18n/useLanguage';
import type { RecordingStatus } from '@/packages/libs/Recorder/interface';

import recorderLocales from '../Recorder.locales';

export interface RecordButtonProps {
  status: RecordingStatus;
  disabled?: boolean;
  onStart: () => void;
  onStop: () => void;
}

function RecordButton(_props: RecordButtonProps) {
  const { status, disabled = false, onStart, onStop } = _props;
  const content = recorderLocales(useLanguage());
  const isBusy = status === 'starting' || status === 'stopping';

  if (status === 'recording' || status === 'stopping') {
    return (
      <button
        type="button"
        data-testid="record-stop"
        disabled={isBusy}
        onClick={onStop}
        className="btn btn-lg h-14 rounded-full border-2 border-ink bg-ink font-display text-lg font-semibold text-neutral-content shadow-pop hover:bg-ink"
      >
        {isBusy ? <span className="loading loading-spinner loading-sm" /> : <span className="size-3.5 rounded-[3px] bg-primary" />}
        {content.stop}
      </button>
    );
  }

  return (
    <button
      type="button"
      data-testid="record-start"
      disabled={disabled || isBusy}
      onClick={onStart}
      className="btn btn-primary btn-lg h-14 rounded-full border-2 border-ink font-display text-lg font-semibold shadow-pop"
    >
      {isBusy ? <span className="loading loading-spinner loading-sm" /> : <span className="size-3.5 rounded-full bg-error ring-2 ring-ink" />}
      {content.start}
    </button>
  );
}

export default RecordButton;
