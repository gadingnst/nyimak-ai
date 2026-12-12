import { browser } from 'wxt/browser';

import commonLocales from '@/packages/libs/I18n/common.locales';
import { DEFAULT_LANGUAGE } from '@/packages/libs/I18n/utils';
import { broadcastMessage, onMessage, sendMessage } from '@/packages/libs/Messaging/messaging';
import { isConfigured } from '@/packages/libs/Settings/defaults';
import readSettings from '@/packages/libs/Settings/readSettings';
import { getSession, saveSession, updateSession } from '@/packages/libs/Storage/sessions';

import { closeOffscreenDocument, ensureOffscreenDocument, getTabStreamId } from './capture';
import { INITIAL_RECORDING_STATE, RECORDING_STATE_KEY } from './constants';
import type { RecordingErrorCode, RecordingSources, RecordingState } from './interface';

/**
 * The recording state lives here, in the background service worker, and nowhere else. It is mirrored
 * to `storage.session`, so a worker that Chrome stopped while idle picks it up again.
 */
let state: RecordingState = INITIAL_RECORDING_STATE;

/** Title of a session whose tab had none and that the user did not name. */
const untitled = commonLocales(DEFAULT_LANGUAGE).untitled;

const restored = browser.storage.session.get(RECORDING_STATE_KEY).then(items => {
  const saved = items[RECORDING_STATE_KEY] as RecordingState | undefined;
  if (saved) state = { ...INITIAL_RECORDING_STATE, ...saved };
}).catch(() => undefined);

function setState(next: RecordingState) {
  state = next;
  void browser.storage.session.set({ [RECORDING_STATE_KEY]: next });
  void broadcastMessage('recorder:state-changed', next);
}

function fail(code: RecordingErrorCode, error: unknown, sources: RecordingSources) {
  setState({
    ...INITIAL_RECORDING_STATE,
    sources,
    status: 'error',
    error: code,
    errorDetail: error instanceof Error ? error.message : String(error)
  });
}

/** Host of a URL, or null for a page without one. */
function getHost(url?: string): string | null {
  if (!url) return null;
  try {
    return new URL(url).host || null;
  } catch {
    return null;
  }
}

async function resolveTab(tabId?: number) {
  if (tabId !== undefined) return browser.tabs.get(tabId);
  const [tab] = await browser.tabs.query({ active: true, lastFocusedWindow: true });
  return tab;
}

async function startRecording(sources: RecordingSources, tabId?: number, title?: string): Promise<RecordingState> {
  await restored;
  if (state.status === 'recording' || state.status === 'starting' || state.status === 'stopping') return state;
  if (!sources.tab && !sources.mic) {
    fail('no-source', 'No source chosen', sources);
    return state;
  }
  const sessionId = crypto.randomUUID();
  const tab = await resolveTab(tabId).catch(() => undefined);
  const sessionTitle = title?.trim() || tab?.title?.trim() || untitled;
  const tabHost = sources.tab ? getHost(tab?.url) : null;
  setState({ ...INITIAL_RECORDING_STATE, status: 'starting', sources, sessionId, title: sessionTitle, tabHost, processing: state.processing });

  try {
    let streamId: string | null = null;
    if (sources.tab) {
      if (tab?.id === undefined) throw new Error('No tab to record');
      streamId = await getTabStreamId(tab.id);
    }
    await ensureOffscreenDocument();
    await sendMessage('offscreen:start', { streamId, sources, sessionId });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    fail(message.startsWith('mic-denied') ? 'mic-denied' : 'capture-failed', error, sources);
    return state;
  }

  setState({ ...state, status: 'recording', startedAt: Date.now() });
  return state;
}

async function processSession(sessionId: string): Promise<RecordingState> {
  await restored;
  const session = await getSession(sessionId);
  if (!session) throw new Error(`No session ${sessionId}`);
  const settings = await readSettings();
  if (!isConfigured(settings)) {
    // Kept as recorded: it can be processed from the session page once the settings are there.
    await updateSession(sessionId, { status: 'recorded' });
    return state;
  }
  await updateSession(sessionId, { status: 'processing', error: null });
  setState({
    ...state,
    processing: {
      sessionId,
      title: session.title,
      durationMs: session.durationMs,
      sizeBytes: session.sizeBytes,
      step: session.transcriptComplete ? 'summarizing' : 'transcribing',
      done: 0,
      total: 1,
      model: session.transcriptComplete ? settings.summaryModel : settings.transcriptionModel
    },
    status: state.status === 'idle' || state.status === 'error' ? 'processing' : state.status
  });
  await ensureOffscreenDocument();
  await sendMessage('offscreen:process', { sessionId, settings });
  return state;
}

async function stopRecording(): Promise<RecordingState> {
  await restored;
  if (state.status !== 'recording' || !state.sessionId) return state;
  const { sessionId, sources, startedAt, title, tabHost } = state;
  setState({ ...state, status: 'stopping' });

  try {
    const result = await sendMessage('offscreen:stop', { sessionId });
    await saveSession({
      id: sessionId,
      title: title ?? untitled,
      createdAt: startedAt ?? Date.now(),
      durationMs: result.durationMs,
      sizeBytes: result.sizeBytes,
      sources,
      tabHost,
      status: 'recorded',
      transcript: [],
      transcriptComplete: false,
      summary: null,
      transcriptionModel: null,
      summaryModel: null,
      error: null
    });
  } catch (error) {
    fail('save-failed', error, sources);
    return state;
  }

  setState({ ...INITIAL_RECORDING_STATE, sources, sessionId, title });
  await processSession(sessionId);
  if (!state.processing) await closeOffscreenDocument().catch(() => undefined);
  return state;
}

/** Answers the pages' recorder messages. Called once by the background entrypoint. */
function registerRecorderController() {
  onMessage('recorder:get-state', async() => {
    await restored;
    return state;
  });
  onMessage('recorder:start', ({ sources, tabId, title }) => startRecording(sources, tabId, title));
  onMessage('recorder:stop', () => stopRecording());
  onMessage('recorder:process', ({ sessionId }) => processSession(sessionId));

  onMessage('processing:progress', async({ sessionId, step, done, total }) => {
    await restored;
    if (state.processing?.sessionId !== sessionId) return;
    const settings = await readSettings();
    setState({
      ...state,
      processing: {
        ...state.processing,
        step,
        done,
        total: Math.max(total, done),
        model: step === 'summarizing' ? settings.summaryModel : settings.transcriptionModel
      }
    });
  });

  onMessage('processing:finished', async({ sessionId }) => {
    await restored;
    if (state.processing?.sessionId !== sessionId) return;
    const isRecording = state.status === 'recording' || state.status === 'starting' || state.status === 'stopping';
    setState({ ...state, processing: null, status: state.status === 'processing' ? 'idle' : state.status });
    if (!isRecording) await closeOffscreenDocument().catch(() => undefined);
  });
}

export default registerRecorderController;
