import type { EpochMs, Nullable } from '@/@types/global';
import type { RecordingSources } from '@/packages/libs/Recorder/interface';
import type { SessionSummary, TranscriptSegment } from '@/packages/libs/Transcription/interface';

/**
 * - `recorded`: audio saved, not processed yet (no settings, or processing was not started)
 * - `processing`: transcript and summary are being made
 * - `done`: transcript and summary are there
 * - `failed`: processing stopped on an error; it can be run again
 */
export type SessionStatus = 'recorded' | 'processing' | 'done' | 'failed';

export interface SessionRecord {
  id: string;
  title: string;
  createdAt: EpochMs;
  durationMs: number;
  /** Size of the saved audio, in bytes. */
  sizeBytes: number;
  sources: RecordingSources;
  /** Host of the recorded tab, such as `meet.google.com`. */
  tabHost: Nullable<string>;
  status: SessionStatus;
  transcript: TranscriptSegment[];
  /** Whether every chunk was transcribed; a run again then only makes the summary. */
  transcriptComplete: boolean;
  summary: Nullable<SessionSummary>;
  transcriptionModel: Nullable<string>;
  summaryModel: Nullable<string>;
  /** Why the last processing failed. */
  error: Nullable<string>;
}

export interface AudioRecord {
  sessionId: string;
  /** The recording as files of up to RECORDER_SEGMENT_MS, each decodable on its own. */
  segments: Blob[];
  mimeType: string;
}
