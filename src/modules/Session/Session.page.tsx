import { Link, useNavigate } from '@tanstack/react-router';
import { AppWindow, Calendar, ChevronLeft, Clock, RefreshCw, Trash2, TriangleAlert } from 'lucide-react';
import { useState } from 'react';

import commonLocales from '@/packages/libs/I18n/common.locales';
import useLanguage from '@/packages/libs/I18n/useLanguage';
import { getLanguageTag } from '@/packages/libs/I18n/utils';
import { sendMessage } from '@/packages/libs/Messaging/messaging';
import { isConfigured } from '@/packages/libs/Settings/defaults';
import useSettings from '@/packages/libs/Settings/useSettings';
import { deleteSession, updateSession } from '@/packages/libs/Storage/sessions';
import { formatDurationShort } from '@/packages/utils/helpers/duration';
import { formatFullDateTime } from '@/packages/utils/helpers/timestamp';

import ExportMenu from './components/ExportMenu';
import SessionTitle from './components/SessionTitle';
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
  const common = commonLocales(language);
  const [settings] = useSettings();
  const navigate = useNavigate();
  const { data: session, error, isLoading, mutate } = useSession(id);
  const [processError, setProcessError] = useState<string | null>(null);

  if (isLoading) {
    return <p className="px-10 py-8 text-sm text-ink-soft">{content.loading}</p>;
  }

  if (error || !session) {
    return (
      <section className="flex flex-col items-start gap-3 px-10 py-8">
        <p role="alert">{error ? content.loadFailed : content.notFound}</p>
        <Link to="/" className="font-semibold text-coral-ink underline">{content.backToHistory}</Link>
      </section>
    );
  }

  const units = { hours: common.unitHours, minutes: common.unitMinutes, seconds: common.unitSeconds };
  const sources = [session.sources.tab && common.sourceTab, session.sources.mic && common.sourceMic].filter(Boolean).join(' + ');
  const canProcess = session.status === 'recorded' || session.status === 'failed';

  const process = async() => {
    if (!isConfigured(settings)) {
      setProcessError(content.missingSettings);
      return;
    }
    setProcessError(null);
    try {
      await sendMessage('recorder:process', { sessionId: session.id });
      await mutate();
    } catch (processFailure) {
      setProcessError(processFailure instanceof Error ? processFailure.message : String(processFailure));
    }
  };

  const rename = async(title: string) => {
    await updateSession(session.id, { title });
    await mutate();
  };

  const remove = async() => {
    if (!window.confirm(content.deleteConfirm)) return;
    await deleteSession(session.id);
    await navigate({ to: '/' });
  };

  return (
    <article data-testid="session-page" data-status={session.status} className="flex flex-col px-10 py-7">
      <Link to="/" className="mb-3 flex w-fit items-center gap-1 text-sm font-semibold text-ink-soft hover:text-ink">
        <ChevronLeft className="size-4" />
        {content.backToHistory}
      </Link>
      <header className="flex flex-wrap items-start justify-between gap-6">
        <div className="min-w-0">
          <SessionTitle title={session.title} onRename={rename} />
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-ink-soft">
            <span className="flex items-center gap-1"><Calendar className="size-3.5" />{formatFullDateTime(session.createdAt, getLanguageTag(language))}</span>
            <span className="flex items-center gap-1"><Clock className="size-3.5" />{formatDurationShort(session.durationMs, units)}</span>
            <span className="flex items-center gap-1"><AppWindow className="size-3.5" />{sources}{session.tabHost && ` · ${session.tabHost}`}</span>
          </div>
        </div>
        <div className="flex items-start gap-2">
          <button type="button" className="btn btn-circle btn-ghost" aria-label={content.delete} title={content.delete} onClick={() => void remove()}>
            <Trash2 className="size-4" />
          </button>
          <ExportMenu session={session} />
        </div>
      </header>

      {session.status === 'processing' && (
        <p data-testid="session-processing" className="mt-5 flex items-center gap-2 rounded-box bg-lilac px-4 py-3 text-sm font-semibold">
          <span className="loading loading-spinner loading-sm" />
          {content.processingNow}
        </p>
      )}
      {canProcess && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-box bg-butter px-4 py-3 text-sm">
          <p className="flex items-start gap-2">
            <TriangleAlert className="mt-0.5 size-4 shrink-0" />
            <span>
              {session.status === 'failed' ? <><b>{content.failedNotice}</b> {session.error}</> : content.recordedNotice}
              {processError && <span className="block text-coral-ink">{processError}</span>}
            </span>
          </p>
          <button type="button" data-testid="process-button" className="btn btn-sm rounded-full border-2 border-ink bg-primary text-primary-content shadow-pop" onClick={() => void process()}>
            <RefreshCw className="size-4" />
            {session.status === 'failed' ? content.processAgain : content.processNow}
          </button>
        </div>
      )}

      <div className="mt-6 grid gap-6 xl:grid-cols-[1fr_400px]">
        <TranscriptView segments={session.transcript} />
        <SummaryView session={session} />
      </div>
    </article>
  );
}

export default SessionPage;
