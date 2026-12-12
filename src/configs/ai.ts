/**
 * Placeholder of the Base URL field. No address is shipped as a default: the user brings their own
 * OpenAI-compatible endpoint (OpenAI, OpenRouter, a gateway such as Nougate, ...).
 */
export const AI_BASE_URL_PLACEHOLDER = 'https://api.openai.com/v1';

/** Rate and channels of the audio sent for transcription: 16 kHz mono WAV. */
export const TRANSCRIBE_SAMPLE_RATE = 16_000;

/** Longest audio in one transcription request (2.5 minutes: about 4.8 MB of WAV, 6.4 MB as base64). */
export const TRANSCRIBE_CHUNK_MS = 150_000;

/** Attempts per chunk and per summary before the session is marked failed. */
export const REQUEST_ATTEMPTS = 3;

/** Wait before the second attempt, doubled after each failure. */
export const REQUEST_RETRY_DELAY_MS = 2_000;
