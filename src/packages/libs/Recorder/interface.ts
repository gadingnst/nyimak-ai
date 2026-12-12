import type { EpochMs, Nullable } from '@/@types/global';

export type RecordingStatus = 'idle' | 'starting' | 'recording' | 'stopping' | 'error';

export type RecordingErrorCode = 'no-source' | 'capture-failed';

export interface RecordingSources {
  /** Audio of the active tab (the lecture or meeting). */
  tab: boolean;
  /** The user's microphone. */
  mic: boolean;
}

/** Owned by the background service worker; pages read it through Messaging. */
export interface RecordingState {
  status: RecordingStatus;
  sources: RecordingSources;
  startedAt: Nullable<EpochMs>;
  sessionId: Nullable<string>;
  error: Nullable<RecordingErrorCode>;
}
