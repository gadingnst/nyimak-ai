import { Search } from 'lucide-react';
import { useState } from 'react';

import cn from '@/designs/utils/cn';
import useLanguage from '@/packages/libs/I18n/useLanguage';
import type { TranscriptSegment } from '@/packages/libs/Transcription/interface';
import { formatDuration } from '@/packages/utils/helpers/duration';

import sessionLocales from '../Session.locales';

export interface TranscriptViewProps {
  segments: TranscriptSegment[];
}

function TranscriptView(_props: TranscriptViewProps) {
  const { segments } = _props;
  const content = sessionLocales(useLanguage());
  const [query, setQuery] = useState('');
  const needle = query.trim().toLowerCase();
  const shown = needle ? segments.filter(segment => segment.text.toLowerCase().includes(needle)) : segments;

  return (
    <section className="flex min-w-0 flex-col rounded-box border border-base-300 bg-base-100 shadow-soft">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-base-300 px-5 py-3.5">
        <h2 className="font-display text-lg font-semibold">{content.transcriptTitle}</h2>
        <label className="input input-sm w-56 rounded-full border-base-300 bg-base-200">
          <Search className="size-3.5 text-ink-soft" />
          <input type="search" placeholder={content.transcriptSearch} value={query} onChange={event => setQuery(event.target.value)} />
        </label>
      </div>
      {segments.length === 0 ? (
        <p className="px-5 py-4 text-sm text-ink-soft">{content.transcriptEmpty}</p>
      ) : shown.length === 0 ? (
        <p className="px-5 py-4 text-sm text-ink-soft">{content.transcriptNoMatch}</p>
      ) : (
        <ol data-testid="transcript" className="flex flex-col px-5 py-3">
          {shown.map(segment => (
            <li
              key={`${segment.startMs}-${segment.text.slice(0, 12)}`}
              data-testid="transcript-line"
              className={cn(['flex gap-4 rounded-field px-2 py-2.5', needle && 'bg-butter'])}
            >
              <span className="h-fit shrink-0 rounded-full bg-base-200 px-2.5 py-0.5 font-mono text-xs font-semibold tabular-nums">
                {formatDuration(segment.startMs)}
              </span>
              <p className="text-[15px] leading-relaxed">
                {segment.speaker && <span className="font-semibold">{segment.speaker}: </span>}
                {segment.text}
              </p>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

export default TranscriptView;
