import cn from '@/designs/utils/cn';
import useLanguage from '@/packages/libs/I18n/useLanguage';
import type { RecordingStatus } from '@/packages/libs/Recorder/interface';

import recorderLocales from '../Recorder.locales';

export interface StatusBadgeProps {
  status: RecordingStatus;
}

const statusClasses: Record<RecordingStatus, string> = {
  idle: 'badge-ghost',
  starting: 'badge-warning',
  recording: 'badge-error',
  stopping: 'badge-warning',
  error: 'badge-error badge-outline'
};

function StatusBadge(_props: StatusBadgeProps) {
  const { status } = _props;
  const content = recorderLocales(useLanguage());
  const labels: Record<RecordingStatus, string> = {
    idle: content.statusIdle,
    starting: content.statusStarting,
    recording: content.statusRecording,
    stopping: content.statusStopping,
    error: content.statusError
  };

  return (
    <span className={cn(['badge gap-1', statusClasses[status]])}>
      {status === 'recording' && <span className="status status-error animate-pulse" />}
      {labels[status]}
    </span>
  );
}

export default StatusBadge;
