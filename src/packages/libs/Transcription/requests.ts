import { createChatCompletion } from '@/packages/libs/OpenAI/client';
import type { ApiConnection, InputAudioFormat, RequestOptions } from '@/packages/libs/OpenAI/interface';

import type { AudioChunk, SessionSummary, TranscriptSegment } from './interface';
import { parseSummaryAnswer, parseTranscriptAnswer } from './parse';
import { buildTranscriptionPrompt, SUMMARY_SYSTEM_PROMPT, transcriptToPromptText } from './prompts';

export interface TranscribeChunkInput {
  connection: ApiConnection;
  model: string;
  chunk: AudioChunk;
  /** The chunk's audio, base64. */
  audioBase64: string;
  format: InputAudioFormat;
}

/**
 * Transcribes one chunk through chat completions with an `input_audio` part
 * @returns the chunk's segments, on the recording's timeline
 */
export async function transcribeChunk(input: TranscribeChunkInput, options: RequestOptions = {}): Promise<TranscriptSegment[]> {
  const { connection, model, chunk, audioBase64, format } = input;
  const answer = await createChatCompletion(connection, {
    model,
    temperature: 0,
    messages: [{
      role: 'user',
      content: [
        { type: 'text', text: buildTranscriptionPrompt(chunk.durationMs) },
        { type: 'input_audio', input_audio: { data: audioBase64, format } }
      ]
    }]
  }, options);
  return parseTranscriptAnswer(answer, chunk.offsetMs, chunk.durationMs);
}

export interface SummarizeInput {
  connection: ApiConnection;
  model: string;
  transcript: TranscriptSegment[];
}

/**
 * Summary of the whole transcript in three sections
 * @returns key points, decisions and tasks
 */
export async function summarizeTranscript(input: SummarizeInput, options: RequestOptions = {}): Promise<SessionSummary> {
  const { connection, model, transcript } = input;
  const answer = await createChatCompletion(connection, {
    model,
    temperature: 0.2,
    messages: [
      { role: 'system', content: SUMMARY_SYSTEM_PROMPT },
      { role: 'user', content: `Transcript:\n${transcriptToPromptText(transcript)}` }
    ]
  }, options);
  return parseSummaryAnswer(answer);
}
