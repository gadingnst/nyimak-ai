export interface TranscriptSegment {
  /** Offset from the start of the recording, in milliseconds. */
  startMs: number;
  endMs: number;
  text: string;
  speaker?: string;
}

export interface SummaryTask {
  text: string;
  /** Who it is for, when the recording says. */
  owner?: string;
  /** When it is due, as said in the recording. */
  due?: string;
}

/** The three sections of a summary: Poin penting, Keputusan, Tugas. */
export interface SessionSummary {
  keyPoints: string[];
  decisions: string[];
  tasks: SummaryTask[];
}

/** A piece of audio sent in one transcription request. */
export interface AudioChunk {
  /** Offset of the chunk in the whole recording, in milliseconds. */
  offsetMs: number;
  durationMs: number;
}
