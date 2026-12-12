import { REQUEST_ATTEMPTS, REQUEST_RETRY_DELAY_MS, TRANSCRIBE_CHUNK_MS, TRANSCRIBE_SAMPLE_RATE } from '@/configs/ai';
import { RECORDER_SEGMENT_MS } from '@/configs/recorder';
import { decodeToMono } from '@/packages/libs/Audio/decode';
import { arrayBufferToBase64, encodeWav, sliceSamples } from '@/packages/libs/Audio/wav';
import { broadcastMessage } from '@/packages/libs/Messaging/messaging';
import { type ApiConnection, ApiError } from '@/packages/libs/OpenAI/interface';
import type { ProcessingStep } from '@/packages/libs/Recorder/interface';
import type { Settings } from '@/packages/libs/Settings/interface';
import { getAudio } from '@/packages/libs/Storage/audio';
import type { SessionRecord } from '@/packages/libs/Storage/interface';
import { getSession, updateSession } from '@/packages/libs/Storage/sessions';
import { planChunks, withRetry } from '@/packages/libs/Transcription/chunks';
import type { TranscriptSegment } from '@/packages/libs/Transcription/interface';
import { mergeTranscripts } from '@/packages/libs/Transcription/parse';
import { summarizeTranscript, transcribeChunk } from '@/packages/libs/Transcription/requests';

function isRetryable(error: unknown): boolean {
  // A malformed answer (not JSON) is worth asking again too; a 401 or 404 is not.
  return error instanceof ApiError ? error.isRetryable : !(error instanceof DOMException);
}

/** Estimated number of chunks, from the recorded segments' expected length, before decoding them. */
function estimateChunkCount(durationMs: number, segmentCount: number): number {
  let count = 0;
  for (let index = 0; index < segmentCount; index += 1) {
    const segmentMs = Math.min(RECORDER_SEGMENT_MS, durationMs - index * RECORDER_SEGMENT_MS);
    count += Math.max(1, planChunks(Math.max(segmentMs, 1), TRANSCRIBE_CHUNK_MS).length);
  }
  return Math.max(1, count);
}

async function transcribeSession(
  session: SessionRecord,
  connection: ApiConnection,
  model: string,
  report: (step: ProcessingStep, done: number, total: number) => void
): Promise<TranscriptSegment[]> {
  const audio = await getAudio(session.id);
  if (!audio || audio.segments.length === 0) throw new Error('The recording has no saved audio');

  let total = estimateChunkCount(session.durationMs, audio.segments.length) + 1;
  let done = 0;
  report('transcribing', done, total);
  const parts: TranscriptSegment[][] = [];
  let offsetMs = 0;

  for (const [segmentIndex, segment] of audio.segments.entries()) {
    const samples = await decodeToMono(segment, TRANSCRIBE_SAMPLE_RATE);
    const segmentMs = Math.round((samples.length / TRANSCRIBE_SAMPLE_RATE) * 1000);
    const chunks = planChunks(segmentMs, TRANSCRIBE_CHUNK_MS, offsetMs);
    // The estimate assumed full segments: correct the total with the real chunks of this one.
    const estimated = estimateChunkCount(Math.min(RECORDER_SEGMENT_MS, session.durationMs - segmentIndex * RECORDER_SEGMENT_MS), 1);
    total += chunks.length - estimated;

    for (const chunk of chunks) {
      const wav = encodeWav(sliceSamples(samples, TRANSCRIBE_SAMPLE_RATE, chunk.offsetMs - offsetMs, chunk.durationMs), TRANSCRIBE_SAMPLE_RATE);
      const segments = await withRetry(
        () => transcribeChunk({ connection, model, chunk, audioBase64: arrayBufferToBase64(wav), format: 'wav' }),
        { attempts: REQUEST_ATTEMPTS, delayMs: REQUEST_RETRY_DELAY_MS, isRetryable }
      );
      parts.push(segments);
      done += 1;
      // Kept as it grows, so a failure later still leaves what was transcribed.
      await updateSession(session.id, { transcript: mergeTranscripts(parts) });
      report('transcribing', done, total);
    }
    offsetMs += segmentMs;
  }
  return mergeTranscripts(parts);
}

/**
 * Transcribes and summarises a saved session, storing each result on it. Runs in the offscreen
 * document and reports with `processing:progress` and, at the end, `processing:finished`.
 * @param sessionId - the session
 * @param settings - base URL, key and models
 */
async function runProcessing(sessionId: string, settings: Settings): Promise<void> {
  const connection: ApiConnection = { baseUrl: settings.baseUrl, apiKey: settings.apiKey };
  const report = (step: ProcessingStep, done: number, total: number) => {
    void broadcastMessage('processing:progress', { sessionId, step, done, total });
  };
  try {
    const stored = await getSession(sessionId);
    if (!stored) throw new Error(`No session ${sessionId}`);
    const session = await updateSession(sessionId, {
      status: 'processing',
      error: null,
      transcriptionModel: stored.transcriptComplete ? stored.transcriptionModel : settings.transcriptionModel,
      summaryModel: settings.summaryModel
    });

    let transcript = session.transcript;
    if (!session.transcriptComplete) {
      transcript = await transcribeSession(session, connection, settings.transcriptionModel, report);
      await updateSession(sessionId, { transcript, transcriptComplete: true });
    }

    report('summarizing', 0, 1);
    const summary = transcript.length === 0
      ? { keyPoints: [], decisions: [], tasks: [] }
      : await withRetry(
        () => summarizeTranscript({ connection, model: settings.summaryModel, transcript }),
        { attempts: REQUEST_ATTEMPTS, delayMs: REQUEST_RETRY_DELAY_MS, isRetryable }
      );
    await updateSession(sessionId, { summary, status: 'done' });
    await broadcastMessage('processing:finished', { sessionId, error: null });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    await updateSession(sessionId, { status: 'failed', error: message }).catch(() => undefined);
    await broadcastMessage('processing:finished', { sessionId, error: message });
  }
}

export default runProcessing;
