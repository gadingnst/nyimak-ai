import type { Nullable } from '@/@types/global';
import useNow from '@/packages/hooks/useNow';
import useLanguage from '@/packages/libs/I18n/useLanguage';
import { formatDuration } from '@/packages/utils/helpers/duration';

import recorderLocales from '../Recorder.locales';

export interface TimerProps {
  startedAt: Nullable<number>;
}

function Timer(_props: TimerProps) {
  const { startedAt } = _props;
  const content = recorderLocales(useLanguage());
  const now = useNow(1000, startedAt !== null);
  const elapsed = startedAt === null ? 0 : now - startedAt;

  return (
    <div className="flex flex-col items-center gap-1">
      <span className="text-xs uppercase text-base-content/60">{content.duration}</span>
      <span className="font-mono text-4xl tabular-nums">{formatDuration(elapsed)}</span>
    </div>
  );
}

export default Timer;
