import { Circle, Square } from 'lucide-react';

import Button from '@/packages/components/base/Buttons/Button';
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
      <Button
        variant="error"
        size="lg"
        block
        loading={isBusy}
        icon={<Square className="h-5 w-5" />}
        onClick={onStop}
      >
        {content.stop}
      </Button>
    );
  }

  return (
    <Button
      size="lg"
      block
      loading={isBusy}
      disabled={disabled}
      icon={<Circle className="h-5 w-5" />}
      onClick={onStart}
    >
      {content.start}
    </Button>
  );
}

export default RecordButton;
