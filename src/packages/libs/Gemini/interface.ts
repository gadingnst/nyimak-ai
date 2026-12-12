export interface TranscriptSegment {
  /** Offset from the start of the recording, in milliseconds. */
  startMs: number;
  endMs: number;
  text: string;
  speaker?: string;
}

export interface GeminiRequestOptions {
  apiKey: string;
  model: string;
  signal?: AbortSignal;
}

export interface TranscribeInput extends GeminiRequestOptions {
  audio: Blob;
}

export interface SummarizeInput extends GeminiRequestOptions {
  transcript: TranscriptSegment[];
}
