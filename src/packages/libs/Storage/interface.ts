import type { EpochMs, Nullable } from '@/@types/global';
import type { TranscriptSegment } from '@/packages/libs/Gemini/interface';
import type { RecordingSources } from '@/packages/libs/Recorder/interface';

export type SessionStatus = 'recorded' | 'transcribing' | 'transcribed' | 'failed';

export interface SessionRecord {
  id: string;
  title: string;
  createdAt: EpochMs;
  durationMs: number;
  sources: RecordingSources;
  status: SessionStatus;
  transcript: TranscriptSegment[];
  /** Markdown from Gemini, once summarised. */
  summary: Nullable<string>;
}

export interface AudioRecord {
  sessionId: string;
  blob: Blob;
  mimeType: string;
}
