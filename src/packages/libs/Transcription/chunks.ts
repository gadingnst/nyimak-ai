import type { AudioChunk } from './interface';

/**
 * Splits a stretch of audio into chunks of at most `chunkMs`. A last piece shorter than `minLastMs`
 * joins the chunk before it, so no request carries a second of audio alone.
 * @param durationMs - length of the audio
 * @param chunkMs - longest chunk
 * @param offsetMs - where the audio starts in the recording
 * @param minLastMs - shortest last chunk
 */
export function planChunks(durationMs: number, chunkMs: number, offsetMs = 0, minLastMs = 10_000): AudioChunk[] {
  if (durationMs <= 0) return [];
  if (chunkMs <= 0) throw new Error('chunkMs must be positive');
  const chunks: AudioChunk[] = [];
  for (let start = 0; start < durationMs; start += chunkMs) {
    chunks.push({ offsetMs: offsetMs + start, durationMs: Math.min(chunkMs, durationMs - start) });
  }
  const last = chunks.at(-1);
  if (chunks.length > 1 && last && last.durationMs < minLastMs) {
    chunks.pop();
    const before = chunks.at(-1);
    if (before) before.durationMs += last.durationMs;
  }
  return chunks;
}

export interface RetryOptions {
  attempts: number;
  /** Wait before the second attempt; doubled for each one after. */
  delayMs: number;
  /** Whether a failure is worth another attempt. */
  isRetryable?: (error: unknown) => boolean;
  signal?: AbortSignal;
  /** Told before each new attempt. */
  onRetry?: (attempt: number, error: unknown) => void;
}

function wait(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(resolve, ms);
    signal?.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(signal.reason);
    }, { once: true });
  });
}

/**
 * Runs `task` until it succeeds, up to `attempts` times, waiting longer after each failure
 * @param task - the work, given the attempt number from 1
 * @param options - attempts, delay, which errors to retry
 */
export async function withRetry<T>(task: (attempt: number) => Promise<T>, options: RetryOptions): Promise<T> {
  const { attempts, delayMs, isRetryable = () => true, signal, onRetry } = options;
  let lastError: unknown;
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    signal?.throwIfAborted();
    try {
      return await task(attempt);
    } catch (error) {
      lastError = error;
      if (attempt === attempts || !isRetryable(error)) break;
      onRetry?.(attempt + 1, error);
      await wait(delayMs * 2 ** (attempt - 1), signal);
    }
  }
  throw lastError;
}
