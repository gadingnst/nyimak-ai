import { ChevronRight, FileText } from 'lucide-react';

import cn from '@/designs/utils/cn';
import { getDashboardUrl } from '@/packages/libs/Extension/dashboard';
import commonLocales from '@/packages/libs/I18n/common.locales';
import useLanguage from '@/packages/libs/I18n/useLanguage';
import { getLanguageTag } from '@/packages/libs/I18n/utils';
import { formatDurationShort } from '@/packages/utils/helpers/duration';
import { formatDayDate } from '@/packages/utils/helpers/timestamp';

import useRecentSessions from '../hooks/useRecentSessions';
import recorderLocales from '../Recorder.locales';

const TINTS = ['bg-peach', 'bg-lilac', 'bg-mint'];

export interface RecentSessionsProps {
  dim?: boolean;
  limit?: number;
  revision: string;
}

function RecentSessions(_props: RecentSessionsProps) {
  const { dim = false, limit = 2, revision } = _props;
  const language = useLanguage();
  const content = recorderLocales(language);
  const common = commonLocales(language);
  const units = { hours: common.unitHours, minutes: common.unitMinutes, seconds: common.unitSeconds };
  const { data: sessions = [] } = useRecentSessions(revision);

  return (
    <section className={cn(['flex flex-col gap-2', dim && 'opacity-60'])}>
      <div className="flex items-center justify-between">
        <h2 className="font-display text-base font-semibold">{content.recentTitle}</h2>
        <a href={getDashboardUrl('/')} target="_blank" rel="noreferrer" className="text-sm font-semibold text-coral-ink hover:underline">
          {content.viewAll}
        </a>
      </div>
      {sessions.length === 0 ? (
        <p className="text-sm text-ink-soft">{content.recentEmpty}</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {sessions.slice(0, limit).map((session, index) => (
            <li key={session.id}>
              <a
                href={getDashboardUrl(`/session/${session.id}`)}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-3 rounded-field bg-base-100 p-2.5 pr-3 shadow-soft transition hover:-translate-y-px"
              >
                <span className={cn(['grid size-10 shrink-0 place-items-center rounded-[0.85rem]', TINTS[index % TINTS.length]])}>
                  <FileText className="size-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold">{session.title}</span>
                  <span className="block text-xs text-ink-soft">
                    {formatDayDate(session.createdAt, getLanguageTag(language))} · {formatDurationShort(session.durationMs, units)}
                  </span>
                </span>
                <ChevronRight className="size-4 text-ink-soft" />
              </a>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default RecentSessions;
