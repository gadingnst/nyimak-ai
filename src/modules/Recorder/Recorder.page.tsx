import { History, Settings as SettingsIcon, TriangleAlert } from 'lucide-react';
import { useEffect, useState } from 'react';

import { DEFAULT_RECORDING_SOURCES } from '@/configs/recorder';
import NyimakMark from '@/packages/components/base/Brand/NyimakMark';
import Wordmark from '@/packages/components/base/Brand/Wordmark';
import { getDashboardUrl } from '@/packages/libs/Extension/dashboard';
import useLanguage from '@/packages/libs/I18n/useLanguage';
import type { RecordingErrorCode } from '@/packages/libs/Recorder/interface';
import { isConfigured } from '@/packages/libs/Settings/defaults';
import useSettings from '@/packages/libs/Settings/useSettings';

import ProcessingCard from './components/ProcessingCard';
import RecentSessions from './components/RecentSessions';
import RecordButton from './components/RecordButton';
import RecordingHero from './components/RecordingHero';
import SourceToggle from './components/SourceToggle';
import StatusBadge from './components/StatusBadge';
import useMicPermission from './hooks/useMicPermission';
import useRecordingState from './hooks/useRecordingState';
import useTargetTab from './hooks/useTargetTab';
import recorderLocales from './Recorder.locales';

function RecorderPage() {
  const content = recorderLocales(useLanguage());
  const [settings] = useSettings();
  const { state, isUnreachable, start, stop } = useRecordingState();
  const tab = useTargetTab();
  const micPermission = useMicPermission();
  const [sources, setSources] = useState(DEFAULT_RECORDING_SOURCES);
  const [title, setTitle] = useState('');
  const [isTitleEdited, setTitleEdited] = useState(false);

  // The title follows the tab until the user types one.
  useEffect(() => {
    if (!isTitleEdited) setTitle(tab?.title ?? '');
  }, [tab?.title, isTitleEdited]);

  const isRecording = state.status === 'recording' || state.status === 'stopping';
  const isActive = isRecording || state.status === 'starting';
  const showProcessing = !isActive && state.processing !== null;
  const hasSource = sources.tab || sources.mic;
  const needsMicPermission = sources.mic && !isActive && micPermission !== 'granted' && micPermission !== 'unknown';
  const errors: Record<RecordingErrorCode, string> = {
    'no-source': content.errorNoSource,
    'capture-failed': content.errorCaptureFailed,
    'mic-denied': content.errorMicDenied,
    'save-failed': content.errorSaveFailed
  };
  const errorMessage = isUnreachable ? content.errorUnreachable : state.error && errors[state.error];
  const tabDetail = [state.tabHost, state.title].filter(Boolean).join(' · ');
  const revision = `${state.status}:${state.processing?.sessionId ?? ''}:${state.processing?.step ?? ''}`;

  return (
    <main className="flex min-h-screen flex-col gap-3.5 bg-base-200 p-5 text-base-content antialiased">
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <NyimakMark className="size-9" />
          <Wordmark className="text-[22px]" />
        </div>
        <StatusBadge status={showProcessing ? 'processing' : state.status} />
      </header>

      {showProcessing && state.processing ? (
        <ProcessingCard processing={state.processing} />
      ) : (
        <>
          <RecordingHero isRecording={isRecording} startedAt={state.startedAt} />
          {!isActive && (
            <label className="flex flex-col gap-1">
              <span className="font-display text-base font-semibold">{content.titleLabel}</span>
              <input
                data-testid="session-title"
                className="input w-full rounded-field border-base-300 bg-base-100"
                placeholder={content.titlePlaceholder}
                value={title}
                onChange={event => {
                  setTitle(event.target.value);
                  setTitleEdited(true);
                }}
              />
            </label>
          )}
          <SourceToggle
            sources={isActive ? state.sources : sources}
            disabled={isActive}
            tabDetail={tabDetail}
            onChange={setSources}
          />
          {!hasSource && !isActive && <p className="text-sm text-coral-ink">{content.errorNoSource}</p>}
          {needsMicPermission && (
            <p className="flex items-center justify-between gap-2 rounded-field bg-butter px-3 py-2 text-sm">
              {content.micPermissionNeeded}
              <a href={getDashboardUrl('/mic')} target="_blank" rel="noreferrer" className="btn btn-xs rounded-full">
                {content.micPermissionAction}
              </a>
            </p>
          )}
          <RecordButton
            status={state.status}
            disabled={!hasSource || isUnreachable}
            onStart={() => start(sources, tab?.id, title)}
            onStop={stop}
          />
        </>
      )}

      {errorMessage && (
        <p role="alert" data-testid="recorder-error" title={state.errorDetail ?? undefined} className="flex items-start gap-2 rounded-field bg-base-100 px-3 py-2 text-sm text-coral-ink shadow-soft">
          <TriangleAlert className="mt-0.5 size-4 shrink-0" />
          {errorMessage}
        </p>
      )}
      {!isConfigured(settings) && !isActive && (
        <p className="rounded-field bg-butter px-3 py-2 text-sm">
          {content.notConfigured}{' '}
          <a href={getDashboardUrl('/settings')} target="_blank" rel="noreferrer" className="font-semibold text-coral-ink underline">
            {content.openSettings}
          </a>
        </p>
      )}

      <RecentSessions dim={isActive || showProcessing} limit={isActive ? 1 : 2} revision={revision} />

      <footer className="mt-auto flex items-center justify-between border-t border-base-300 pt-3 text-sm">
        <a href={getDashboardUrl('/')} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 font-semibold text-ink-soft hover:text-ink">
          <History className="size-4" />
          {content.history}
        </a>
        <a href={getDashboardUrl('/settings')} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 font-semibold text-ink-soft hover:text-ink">
          <SettingsIcon className="size-4" />
          {content.settings}
        </a>
      </footer>
    </main>
  );
}

export default RecorderPage;
