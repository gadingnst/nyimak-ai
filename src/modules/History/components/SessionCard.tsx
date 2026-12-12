import { Link } from '@tanstack/react-router';
import { ArrowRight, Clock, ListChecks } from 'lucide-react';

import cn from '@/designs/utils/cn';
import commonLocales from '@/packages/libs/I18n/common.locales';
import useLanguage from '@/packages/libs/I18n/useLanguage';
import { getLanguageTag } from '@/packages/libs/I18n/utils';
import type { SessionRecord, SessionStatus } from '@/packages/libs/Storage/interface';
import { formatDurationShort } from '@/packages/utils/helpers/duration';
import { formatFullDateTime } from '@/packages/utils/helpers/timestamp';

import historyLocales from '../History.locales';

const STATUS_TINTS: Record<SessionStatus, string> = {
  recorded: 'bg-butter',
  processing: 'bg-lilac',
  done: 'bg-mint',
  failed: 'bg-peach'
};

export interface SessionCardProps {
  session: SessionRecord;
}

function SessionCard(_props: SessionCardProps) {
  const { session } = _props;
  const language = useLanguage();
  const content = historyLocales(language);
  const common = commonLocales(language);
  const units = { hours: common.unitHours, minutes: common.unitMinutes, seconds: common.unitSeconds };
  const statusLabels: Record<SessionStatus, string> = {
    recorded: common.statusRecorded,
    processing: common.statusProcessing,
    done: common.statusDone,
    failed: common.statusFailed
  };
  const preview = session.summary?.keyPoints[0] ?? session.transcript[0]?.text ?? content.noSummaryYet;

  return (
    <Link
      to="/session/$id"
      params={{ id: session.id }}
      data-testid="session-card"
      className="group flex flex-col gap-3 rounded-box border border-base-300 bg-base-100 p-5 shadow-soft transition hover:-translate-y-0.5"
    >
      <div className="flex items-center justify-between">
        <span className={cn(['rounded-full px-3 py-1 text-xs font-semibold text-ink', STATUS_TINTS[session.status]])}>
          {statusLabels[session.status]}
        </span>
        <span className="flex items-center gap-1 text-xs font-semibold text-ink-soft">
          <Clock className="size-3.5" />
          {formatDurationShort(session.durationMs, units)}
        </span>
      </div>
      <div>
        <h3 className="font-display text-lg font-semibold leading-snug">{session.title}</h3>
        <p className="text-xs text-ink-soft">{formatFullDateTime(session.createdAt, getLanguageTag(language))}</p>
      </div>
      <p className="line-clamp-2 text-sm leading-relaxed text-ink-soft">{preview}</p>
      <div className="mt-auto flex items-center gap-2 border-t border-base-300 pt-3 text-xs font-semibold text-ink-soft">
        <ListChecks className="size-3.5" />
        {session.summary?.tasks.length ?? 0} {content.tasks}
        <span className="ml-auto flex items-center gap-1 text-coral-ink">{content.open}<ArrowRight className="size-3.5" /></span>
      </div>
    </Link>
  );
}

export default SessionCard;
