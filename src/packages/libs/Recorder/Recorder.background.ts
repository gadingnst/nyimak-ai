import { broadcastMessage, onMessage } from '@/packages/libs/Messaging/messaging';

import { INITIAL_RECORDING_STATE } from './constants';
import type { RecordingSources, RecordingState } from './interface';

/**
 * The recording state lives here, in the background service worker, and nowhere else.
 * TODO(recording): the worker can stop while idle; mirror the state to `browser.storage.session`
 * and restore it on start.
 */
let state: RecordingState = INITIAL_RECORDING_STATE;

function setState(next: RecordingState) {
  state = next;
  void broadcastMessage('recorder:state-changed', state);
}

async function startRecording(sources: RecordingSources, _tabId?: number): Promise<RecordingState> {
  if (state.status === 'recording' || state.status === 'starting') return state;
  if (!sources.tab && !sources.mic) {
    setState({ ...INITIAL_RECORDING_STATE, sources, status: 'error', error: 'no-source' });
    return state;
  }
  // TODO(recording): getTabStreamId(tabId) when sources.tab, ensureOffscreenDocument(), then send
  // 'offscreen:start' with the stream id; set 'error' / 'capture-failed' if any step fails.
  setState({
    status: 'recording',
    sources,
    startedAt: Date.now(),
    sessionId: crypto.randomUUID(),
    error: null
  });
  return state;
}

async function stopRecording(): Promise<RecordingState> {
  if (state.status !== 'recording') return state;
  // TODO(recording): send 'offscreen:stop', save the session with Storage, closeOffscreenDocument().
  setState({ ...INITIAL_RECORDING_STATE, sources: state.sources });
  return state;
}

/** Answers the pages' recorder messages. Called once by the background entrypoint. */
function registerRecorderController() {
  onMessage('recorder:get-state', () => state);
  onMessage('recorder:start', ({ sources, tabId }) => startRecording(sources, tabId));
  onMessage('recorder:stop', () => stopRecording());
}

export default registerRecorderController;
