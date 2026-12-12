import { useState } from 'react';

import { DEFAULT_RECORDING_SOURCES } from '@/configs/recorder';
import { getDashboardUrl } from '@/packages/libs/Extension/dashboard';
import useLanguage from '@/packages/libs/I18n/useLanguage';
import type { RecordingErrorCode } from '@/packages/libs/Recorder/interface';

import RecentSessions from './components/RecentSessions';
import RecordButton from './components/RecordButton';
import SourceToggle from './components/SourceToggle';
import StatusBadge from './components/StatusBadge';
import Timer from './components/Timer';
import useRecordingState from './hooks/useRecordingState';
import recorderLocales from './Recorder.locales';

function RecorderPage() {
  const content = recorderLocales(useLanguage());
  const { state, isUnreachable, start, stop } = useRecordingState();
  const [sources, setSources] = useState(DEFAULT_RECORDING_SOURCES);
  const isActive = state.status === 'recording' || state.status === 'starting' || state.status === 'stopping';
  const hasSource = sources.tab || sources.mic;
  const errors: Record<RecordingErrorCode, string> = {
    'no-source': content.errorNoSource,
    'capture-failed': content.errorCaptureFailed
  };
  const errorMessage = isUnreachable ? content.errorUnreachable : state.error && errors[state.error];

  return (
    <main className="flex min-h-screen flex-col gap-4 bg-base-100 p-4 text-base-content">
      <header className="flex items-center justify-between">
        <h1 className="text-lg font-bold">{content.appName}</h1>
        <StatusBadge status={state.status} />
      </header>
      <Timer startedAt={state.startedAt} />
      <SourceToggle
        sources={isActive ? state.sources : sources}
        disabled={isActive}
        onChange={setSources}
      />
      {!hasSource && !isActive && <p className="text-sm text-warning">{content.errorNoSource}</p>}
      <RecordButton
        status={state.status}
        disabled={!hasSource || isUnreachable}
        onStart={() => start(sources)}
        onStop={stop}
      />
      {errorMessage && <p role="alert" className="text-sm text-error">{errorMessage}</p>}
      <RecentSessions />
      <footer className="mt-auto flex justify-between text-sm">
        <a href={getDashboardUrl('/')} target="_blank" rel="noreferrer" className="link link-primary">
          {content.viewAll}
        </a>
        <a href={getDashboardUrl('/settings')} target="_blank" rel="noreferrer" className="link">
          {content.settings}
        </a>
      </footer>
    </main>
  );
}

export default RecorderPage;
