import { Sparkles } from 'lucide-react';

import Button from '@/packages/components/base/Buttons/Button';
import Card from '@/packages/components/base/Displays/Card';
import useLanguage from '@/packages/libs/I18n/useLanguage';
import type { SessionRecord } from '@/packages/libs/Storage/interface';

import useSummarize, { type SummarizeErrorCode } from '../hooks/useSummarize';
import sessionLocales from '../Session.locales';

export interface SummaryViewProps {
  session: SessionRecord;
}

function SummaryView(_props: SummaryViewProps) {
  const { session } = _props;
  const content = sessionLocales(useLanguage());
  const { summarize, isSummarizing, errorCode } = useSummarize(session);
  const errors: Record<SummarizeErrorCode, string> = {
    'missing-api-key': content.summarizeMissingApiKey,
    'not-implemented': content.summarizeNotImplemented,
    'failed': content.summarizeFailed
  };

  return (
    <Card>
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-lg font-semibold">{content.summaryTitle}</h2>
        <Button
          size="sm"
          variant="outline"
          loading={isSummarizing}
          icon={<Sparkles className="h-4 w-4" />}
          onClick={summarize}
        >
          {content.summarize}
        </Button>
      </div>
      {/* TODO(gemini): render the summary as Markdown. */}
      <p className="whitespace-pre-wrap text-sm">
        {session.summary ?? <span className="text-base-content/60">{content.summaryEmpty}</span>}
      </p>
      {errorCode && <p role="alert" className="text-sm text-error">{errors[errorCode]}</p>}
    </Card>
  );
}

export default SummaryView;
