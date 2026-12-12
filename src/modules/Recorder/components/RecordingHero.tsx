import type { Nullable } from '@/@types/global';
import NyimakMark from '@/packages/components/base/Brand/NyimakMark';
import useNow from '@/packages/hooks/useNow';
import useLanguage from '@/packages/libs/I18n/useLanguage';
import { formatDuration } from '@/packages/utils/helpers/duration';

import recorderLocales from '../Recorder.locales';

export interface RecordingHeroProps {
  isRecording: boolean;
  startedAt: Nullable<number>;
}

const EQ_BARS = [0.5, 0.9, 0.7, 1, 0.6, 0.85, 0.45];

/** The card at the top of the panel: the mark, the timer and a line under it. */
function RecordingHero(_props: RecordingHeroProps) {
  const { isRecording, startedAt } = _props;
  const content = recorderLocales(useLanguage());
  const now = useNow(1000, isRecording && startedAt !== null);
  const elapsed = isRecording && startedAt !== null ? now - startedAt : 0;

  return (
    <section className="rounded-box bg-base-100 px-5 py-5 text-center shadow-soft">
      {isRecording ? (
        <>
          <div className="relative mx-auto mb-2 grid size-20 place-items-center">
            <span className="absolute inset-0 animate-ring rounded-[2rem] bg-primary/30" />
            <span className="absolute inset-0 animate-ring rounded-[2rem] bg-primary/20 [animation-delay:1s]" />
            <NyimakMark className="relative size-16" animated />
          </div>
          <div className="mx-auto mb-2 flex h-9 items-center justify-center gap-1.5" aria-hidden="true">
            {EQ_BARS.map((height, index) => (
              <span
                key={index}
                className="w-1.5 origin-center animate-eq rounded-full bg-primary"
                style={{ height: `${Math.round(height * 34)}px`, animationDelay: `${index * 0.12}s` }}
              />
            ))}
          </div>
        </>
      ) : (
        <div className="mx-auto mb-2 w-fit animate-bob">
          <NyimakMark className="size-12" />
        </div>
      )}
      <p data-testid="recorder-timer" className="font-display text-[48px] font-medium leading-none tabular-nums">
        {formatDuration(elapsed)}
      </p>
      <p className={isRecording ? 'mt-2 text-sm font-semibold text-coral-ink' : 'mt-2 text-sm text-ink-soft'}>
        {isRecording ? content.recordingHint : content.idleHint}
      </p>
    </section>
  );
}

export default RecordingHero;
