import { Check } from 'lucide-react';

import cn from '@/designs/utils/cn';
import NyimakMark from '@/packages/components/base/Brand/NyimakMark';
import commonLocales from '@/packages/libs/I18n/common.locales';
import useLanguage from '@/packages/libs/I18n/useLanguage';
import { getLanguageTag } from '@/packages/libs/I18n/utils';
import type { ProcessingState } from '@/packages/libs/Recorder/interface';
import { formatBytes } from '@/packages/utils/helpers/bytes';
import { formatDurationShort } from '@/packages/utils/helpers/duration';

import recorderLocales from '../Recorder.locales';

type StepState = 'done' | 'now' | 'wait';

interface StepProps {
  state: StepState;
  label: string;
  detail: string;
}

function Step(_props: StepProps) {
  const { state, label, detail } = _props;
  return (
    <li className="flex items-start gap-3" data-step-state={state}>
      <span className={cn(['mt-0.5 grid size-7 shrink-0 place-items-center rounded-full', state === 'done' ? 'bg-accent' : state === 'now' ? 'bg-primary' : 'bg-base-200'])}>
        {state === 'done' && <Check className="size-4" />}
        {state === 'now' && <span className="loading loading-spinner loading-xs" />}
        {state === 'wait' && <span className="size-2 rounded-full bg-base-300" />}
      </span>
      <span>
        <span className={cn(['block text-sm font-semibold', state === 'wait' && 'text-ink-soft'])}>{label}</span>
        <span className="block text-xs text-ink-soft">{detail}</span>
      </span>
    </li>
  );
}

export interface ProcessingCardProps {
  processing: ProcessingState;
}

/** Progress of a session being transcribed and summarised, as in the mockup's "Memproses" panel. */
function ProcessingCard(_props: ProcessingCardProps) {
  const { processing } = _props;
  const language = useLanguage();
  const content = recorderLocales(language);
  const common = commonLocales(language);
  const units = { hours: common.unitHours, minutes: common.unitMinutes, seconds: common.unitSeconds };
  const isSummarizing = processing.step === 'summarizing';
  const chunks = Math.max(1, processing.total - 1);
  const percent = isSummarizing ? 95 : Math.round((Math.min(processing.done, chunks) / chunks) * 90);

  return (
    <div data-testid="processing-card" className="flex flex-col gap-3.5">
      <section className="rounded-box bg-base-100 px-5 py-5 text-center shadow-soft">
        <div className="mx-auto mb-2 w-fit animate-bob">
          <NyimakMark className="size-12" animated />
        </div>
        <p className="font-display text-2xl font-semibold">
          {isSummarizing ? content.processingSummary : content.processingTranscript}
        </p>
        <p className="mt-1 truncate text-sm text-ink-soft">
          {processing.title} · {formatDurationShort(processing.durationMs, units)}
        </p>
        <progress className="progress progress-primary mt-4 h-2.5 w-full" value={percent} max={100} />
        <p className="mt-1.5 text-xs text-ink-soft">{content.processingHint}</p>
      </section>
      <ol className="flex flex-col gap-2.5 rounded-box bg-base-100 p-4 shadow-soft">
        <Step
          state="done"
          label={content.stepSaved}
          detail={`${content.stepSavedDetail} (${formatBytes(processing.sizeBytes, getLanguageTag(language))})`}
        />
        <Step
          state={isSummarizing ? 'done' : 'now'}
          label={content.stepTranscript}
          detail={isSummarizing
            ? `${chunks} ${content.stepParts}`
            : `${content.stepTranscriptDetail} ${processing.model} · ${Math.min(processing.done, chunks)}/${chunks} ${content.stepParts}`}
        />
        <Step
          state={isSummarizing ? 'now' : 'wait'}
          label={content.stepSummary}
          detail={isSummarizing ? `${content.stepTranscriptDetail} ${processing.model}` : content.stepSummaryDetail}
        />
      </ol>
    </div>
  );
}

export default ProcessingCard;
