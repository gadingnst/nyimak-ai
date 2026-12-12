import { Search } from 'lucide-react';
import { useState } from 'react';

import useLanguage from '@/packages/libs/I18n/useLanguage';

import EmptyState from './components/EmptyState';
import SessionCard from './components/SessionCard';
import historyLocales from './History.locales';
import useSessions from './hooks/useSessions';
import { filterSessions } from './services/filter-sessions';

function HistoryPage() {
  const content = historyLocales(useLanguage());
  const { data: sessions, error, isLoading } = useSessions();
  const [query, setQuery] = useState('');
  const shown = sessions ? filterSessions(sessions, query) : [];

  return (
    <div className="px-10 py-8">
      <header className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <h1 className="font-display text-[34px] font-semibold leading-tight">{content.pageTitle}</h1>
          <p className="text-ink-soft">
            {sessions && sessions.length > 0 ? `${sessions.length} ${content.countSuffix}` : content.countEmpty}
          </p>
        </div>
        <label className="input w-72 rounded-full border-base-300 bg-base-200">
          <Search className="size-4 text-ink-soft" />
          <input type="search" placeholder={content.searchPlaceholder} value={query} onChange={event => setQuery(event.target.value)} />
        </label>
      </header>
      {isLoading && <p className="mt-6 text-sm text-ink-soft">{content.loading}</p>}
      {error && <p role="alert" className="mt-6 text-sm text-coral-ink">{content.loadFailed}</p>}
      {sessions && sessions.length === 0 && <EmptyState />}
      {sessions && sessions.length > 0 && shown.length === 0 && <p className="mt-6 text-ink-soft">{content.noMatch}</p>}
      {shown.length > 0 && (
        <div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {shown.map(session => <SessionCard key={session.id} session={session} />)}
        </div>
      )}
    </div>
  );
}

export default HistoryPage;
