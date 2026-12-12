import type { SummarizeInput, TranscribeInput, TranscriptSegment } from './interface';

/**
 * The extension calls the Gemini API directly with the user's own key: no server in between.
 * Thrown by the calls below until they are implemented.
 */
export class GeminiNotImplementedError extends Error {
  constructor(operation: string) {
    super(`Gemini ${operation} is not implemented yet`);
    this.name = 'GeminiNotImplementedError';
  }
}

/**
 * Transcribes a recording into timestamped segments.
 * TODO(gemini): upload the audio with the Files API, call `models/{model}:generateContent` with a
 * prompt asking for JSON segments (start, end, text), validate and return them.
 */
export async function transcribeAudio(_input: TranscribeInput): Promise<TranscriptSegment[]> {
  throw new GeminiNotImplementedError('transcribeAudio');
}

/**
 * Summarises a transcript as Markdown.
 * TODO(gemini): call `models/{model}:generateContent` with the transcript text.
 */
export async function summarizeTranscript(_input: SummarizeInput): Promise<string> {
  throw new GeminiNotImplementedError('summarizeTranscript');
}
