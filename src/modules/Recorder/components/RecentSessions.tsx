import { getDashboardUrl } from '@/packages/libs/Extension/dashboard';
import useLanguage from '@/packages/libs/I18n/useLanguage';
import { getLanguageTag } from '@/packages/libs/I18n/utils';
import { formatDuration } from '@/packages/utils/helpers/duration';
import { formatDateTime } from '@/packages/utils/helpers/timestamp';

import useRecentSessions from '../hooks/useRecentSessions';
import recorderLocales from '../Recorder.locales';

function RecentSessions() {
  const language = useLanguage();
  const content = recorderLocales(language);
  const { data: sessions = [] } = useRecentSessions();

  return (
    <section className="flex flex-col gap-2">
      <h2 className="text-sm font-semibold">{content.recentTitle}</h2>
      {sessions.length === 0 ? (
        <p className="text-sm text-base-content/60">{content.recentEmpty}</p>
      ) : (
        <ul className="list rounded-box bg-base-200">
          {sessions.map(session => (
            <li key={session.id} className="list-row p-0">
              <a
                href={getDashboardUrl(`/session/${session.id}`)}
                target="_blank"
                rel="noreferrer"
                className="list-col-grow flex flex-col px-3 py-2 hover:bg-base-300"
              >
                <span className="truncate text-sm font-medium">{session.title}</span>
                <span className="text-xs text-base-content/60">
                  {formatDateTime(session.createdAt, getLanguageTag(language))} · {formatDuration(session.durationMs)}
                </span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default RecentSessions;
