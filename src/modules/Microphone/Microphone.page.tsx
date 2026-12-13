import { CircleCheck, CircleX, Mic } from 'lucide-react';
import { useState } from 'react';

import useLanguage from '@/packages/libs/I18n/useLanguage';

import microphoneLocales from './Microphone.locales';

type Outcome = 'idle' | 'granted' | 'denied';

/**
 * Asks for the microphone from a full tab: the side panel and the offscreen document cannot show
 * Chrome's permission prompt, and the extension's permission is shared by all its pages.
 */
function MicrophonePage() {
  const content = microphoneLocales(useLanguage());
  const [outcome, setOutcome] = useState<Outcome>('idle');

  const ask = async() => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach(track => track.stop());
      setOutcome('granted');
    } catch {
      setOutcome('denied');
    }
  };

  return (
    <div className="px-10 py-8">
      <h1 className="font-display text-[34px] font-semibold leading-tight">{content.pageTitle}</h1>
      <p className="max-w-xl text-ink-soft">{content.pageHint}</p>
      <button
        type="button"
        data-testid="microphone-allow"
        className="btn mt-6 h-11 rounded-full border-2 border-ink bg-primary px-6 font-semibold text-primary-content shadow-pop"
        onClick={() => void ask()}
      >
        <Mic className="size-4" />
        {content.allow}
      </button>
      {outcome === 'granted' && <p data-testid="microphone-granted" className="mt-4 flex items-center gap-1.5 font-semibold text-mint-ink"><CircleCheck className="size-4" />{content.granted}</p>}
      {outcome === 'denied' && <p className="mt-4 flex items-center gap-1.5 font-semibold text-coral-ink"><CircleX className="size-4" />{content.denied}</p>}
    </div>
  );
}

export default MicrophonePage;
