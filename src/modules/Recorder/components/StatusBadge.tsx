import cn from '@/designs/utils/cn';
import useLanguage from '@/packages/libs/I18n/useLanguage';
import type { RecordingStatus } from '@/packages/libs/Recorder/interface';

import recorderLocales from '../Recorder.locales';

export interface StatusBadgeProps {
  status: RecordingStatus;
}

const statusClasses: Record<RecordingStatus, string> = {
  idle: 'bg-base-100 shadow-soft',
  starting: 'bg-warning text-warning-content',
  recording: 'bg-error text-error-content',
  stopping: 'bg-warning text-warning-content',
  processing: 'bg-secondary text-secondary-content',
  error: 'bg-base-100 text-coral-ink shadow-soft'
};

function StatusBadge(_props: StatusBadgeProps) {
  const { status } = _props;
  const content = recorderLocales(useLanguage());
  const labels: Record<RecordingStatus, string> = {
    idle: content.statusIdle,
    starting: content.statusStarting,
    recording: content.statusRecording,
    stopping: content.statusStopping,
    processing: content.statusProcessing,
    error: content.statusError
  };

  return (
    <span data-testid="recorder-status" data-status={status} className={cn(['badge gap-1.5 border-0 font-semibold', statusClasses[status]])}>
      {status === 'idle' && <span className="size-2 rounded-full bg-accent" />}
      {status === 'recording' && <span className="size-2 animate-pulse rounded-full bg-error-content" />}
      {(status === 'processing' || status === 'starting' || status === 'stopping') && <span className="loading loading-spinner size-3" />}
      {status === 'error' && <span className="size-2 rounded-full bg-error" />}
      {labels[status]}
    </span>
  );
}

export default StatusBadge;
