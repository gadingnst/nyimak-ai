import type { RecordingSources } from '@/packages/libs/Recorder/interface';

/** Audio format the offscreen MediaRecorder writes. */
export const RECORDER_MIME_TYPE = 'audio/webm;codecs=opus';

/** How often MediaRecorder hands over a chunk, in milliseconds. */
export const RECORDER_TIMESLICE_MS = 1000;

/** Offscreen document holding the MediaRecorder, built from src/entrypoints/offscreen. */
export const RECORDER_OFFSCREEN_PATH = '/offscreen.html';

export const DEFAULT_RECORDING_SOURCES: RecordingSources = {
  tab: true,
  mic: false
};
