import type { RecordingSources } from '@/packages/libs/Recorder/interface';

/** Audio format the offscreen MediaRecorder writes. */
export const RECORDER_MIME_TYPE = 'audio/webm;codecs=opus';

/** Opus bitrate: speech stays clear, and two hours take about 29 MB. */
export const RECORDER_BITS_PER_SECOND = 32_000;

/**
 * A long recording is written as files of this length, each a WebM of its own, so processing decodes
 * one at a time instead of holding two hours of samples in memory.
 */
export const RECORDER_SEGMENT_MS = 5 * 60_000;

/** Offscreen document holding the MediaRecorder, built from src/entrypoints/offscreen. */
export const RECORDER_OFFSCREEN_PATH = '/offscreen.html';

export const DEFAULT_RECORDING_SOURCES: RecordingSources = {
  tab: true,
  mic: true
};
