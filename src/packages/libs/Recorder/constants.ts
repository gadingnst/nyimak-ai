import { DEFAULT_RECORDING_SOURCES } from '@/configs/recorder';

import type { RecordingState } from './interface';

export const INITIAL_RECORDING_STATE: RecordingState = {
  status: 'idle',
  sources: DEFAULT_RECORDING_SOURCES,
  startedAt: null,
  sessionId: null,
  error: null
};
