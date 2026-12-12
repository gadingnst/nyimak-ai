import { Link } from '@tanstack/react-router';

import Card from '@/packages/components/base/Displays/Card';
import useLanguage from '@/packages/libs/I18n/useLanguage';
import { getLanguageTag } from '@/packages/libs/I18n/utils';
import type { SessionRecord, SessionStatus } from '@/packages/libs/Storage/interface';
import { formatDuration } from '@/packages/utils/helpers/duration';
import { formatDateTime } from '@/packages/utils/helpers/timestamp';

import historyLocales from '../History.locales';

export interface SessionCardProps {
  session: SessionRecord;
}

function SessionCard(_props: SessionCardProps) {
  const { session } = _props;
  const language = useLanguage();
  const content = historyLocales(language);
  const statusLabels: Record<SessionStatus, string> = {
    recorded: content.statusRecorded,
    transcribing: content.statusTranscribing,
    transcribed: content.statusTranscribed,
    failed: content.statusFailed
  };

  return (
    <Link to="/session/$id" params={{ id: session.id }} className="block">
      <Card className="transition-colors hover:bg-base-300">
        <div className="flex items-start justify-between gap-2">
          <h2 className="font-semibold">{session.title}</h2>
          <span className="badge badge-ghost badge-sm shrink-0">{statusLabels[session.status]}</span>
        </div>
        <p className="text-sm text-base-content/60">
          {formatDateTime(session.createdAt, getLanguageTag(language))} · {formatDuration(session.durationMs)}
        </p>
      </Card>
    </Link>
  );
}

export default SessionCard;
