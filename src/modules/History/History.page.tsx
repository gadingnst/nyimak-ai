import useLanguage from '@/packages/libs/I18n/useLanguage';

import EmptyState from './components/EmptyState';
import SessionCard from './components/SessionCard';
import historyLocales from './History.locales';
import useSessions from './hooks/useSessions';

function HistoryPage() {
  const content = historyLocales(useLanguage());
  const { data: sessions, error, isLoading } = useSessions();

  return (
    <section className="flex flex-col gap-4">
      <h1 className="text-2xl font-bold">{content.pageTitle}</h1>
      {isLoading && <p className="text-sm text-base-content/60">{content.loading}</p>}
      {error && <p role="alert" className="text-sm text-error">{content.loadFailed}</p>}
      {sessions && sessions.length === 0 && <EmptyState />}
      {sessions && sessions.length > 0 && (
        <ul className="flex flex-col gap-3">
          {sessions.map(session => (
            <li key={session.id}>
              <SessionCard session={session} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default HistoryPage;
