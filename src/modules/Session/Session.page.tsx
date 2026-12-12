import { Link } from '@tanstack/react-router';

import useLanguage from '@/packages/libs/I18n/useLanguage';
import { getLanguageTag } from '@/packages/libs/I18n/utils';
import { formatDuration } from '@/packages/utils/helpers/duration';
import { formatDateTime } from '@/packages/utils/helpers/timestamp';

import ExportMenu from './components/ExportMenu';
import SummaryView from './components/SummaryView';
import TranscriptView from './components/TranscriptView';
import useSession from './hooks/useSession';
import sessionLocales from './Session.locales';

export interface SessionPageProps {
  id: string;
}

function SessionPage(_props: SessionPageProps) {
  const { id } = _props;
  const language = useLanguage();
  const content = sessionLocales(language);
  const { data: session, error, isLoading } = useSession(id);

  if (isLoading) {
    return <p className="text-sm text-base-content/60">{content.loading}</p>;
  }

  if (error || !session) {
    return (
      <section className="flex flex-col items-start gap-3">
        <p role="alert">{error ? content.loadFailed : content.notFound}</p>
        <Link to="/" className="link link-primary">{content.backToHistory}</Link>
      </section>
    );
  }

  return (
    <article className="flex flex-col gap-6">
      <header className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold">{session.title}</h1>
          <p className="text-sm text-base-content/60">
            {formatDateTime(session.createdAt, getLanguageTag(language))} · {formatDuration(session.durationMs)}
          </p>
        </div>
        <ExportMenu session={session} />
      </header>
      <SummaryView session={session} />
      <TranscriptView segments={session.transcript} />
    </article>
  );
}

export default SessionPage;
