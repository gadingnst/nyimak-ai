import { DEFAULT_RECORDING_SOURCES } from '@/configs/recorder';

import type { RecordingState } from './interface';

export const INITIAL_RECORDING_STATE: RecordingState = {
  status: 'idle',
  sources: DEFAULT_RECORDING_SOURCES,
  startedAt: null,
  sessionId: null,
  title: null,
  tabHost: null,
  error: null,
  errorDetail: null,
  processing: null
};

/** Key of the recording state in chrome.storage.session, so it survives the service worker stopping. */
export const RECORDING_STATE_KEY = 'nyimak:recording-state';
