import type { TranscriptSegment } from '@/packages/libs/Gemini/interface';
import useLanguage from '@/packages/libs/I18n/useLanguage';
import { formatOffset } from '@/packages/utils/helpers/timestamp';

import sessionLocales from '../Session.locales';

export interface TranscriptViewProps {
  segments: TranscriptSegment[];
}

function TranscriptView(_props: TranscriptViewProps) {
  const { segments } = _props;
  const content = sessionLocales(useLanguage());

  return (
    <section className="flex flex-col gap-2">
      <h2 className="text-lg font-semibold">{content.transcriptTitle}</h2>
      {segments.length === 0 ? (
        <p className="text-sm text-base-content/60">{content.transcriptEmpty}</p>
      ) : (
        <ol className="flex flex-col gap-2">
          {segments.map(segment => (
            <li key={segment.startMs} className="flex gap-3 text-sm">
              <span className="shrink-0 font-mono text-base-content/60">{formatOffset(segment.startMs)}</span>
              <p>{segment.text}</p>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

export default TranscriptView;
