import type { EpochMs, Nullable } from '@/@types/global';

export type RecordingStatus = 'idle' | 'starting' | 'recording' | 'stopping' | 'processing' | 'error';

export type RecordingErrorCode = 'no-source' | 'capture-failed' | 'mic-denied' | 'save-failed';

export interface RecordingSources {
  /** Audio of the active tab (the lecture or meeting). */
  tab: boolean;
  /** The user's microphone. */
  mic: boolean;
}

export type ProcessingStep = 'transcribing' | 'summarizing';

/** Progress of the session being transcribed and summarised. */
export interface ProcessingState {
  sessionId: string;
  title: string;
  durationMs: number;
  sizeBytes: number;
  step: ProcessingStep;
  /** Requests finished: one per audio chunk, then one for the summary. */
  done: number;
  total: number;
  model: string;
}

/** Owned by the background service worker; pages read it through Messaging. */
export interface RecordingState {
  status: RecordingStatus;
  sources: RecordingSources;
  startedAt: Nullable<EpochMs>;
  sessionId: Nullable<string>;
  title: Nullable<string>;
  tabHost: Nullable<string>;
  error: Nullable<RecordingErrorCode>;
  /** Detail of the error, for the log and the curious. */
  errorDetail: Nullable<string>;
  processing: Nullable<ProcessingState>;
}

/** What the offscreen document reports when a recording stops. */
export interface RecordingResult {
  durationMs: number;
  sizeBytes: number;
  segmentCount: number;
}
