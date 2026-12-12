import { RECORDER_BITS_PER_SECOND, RECORDER_MIME_TYPE, RECORDER_SEGMENT_MS } from '@/configs/recorder';
import { onMessage } from '@/packages/libs/Messaging/messaging';
import runProcessing from '@/packages/libs/Processing/pipeline';
import { saveAudio } from '@/packages/libs/Storage/audio';

import type { RecordingResult, RecordingSources } from './interface';

interface ActiveRecording {
  sessionId: string;
  streams: MediaStream[];
  context: AudioContext;
  destination: MediaStreamAudioDestinationNode;
  recorder: MediaRecorder;
  /** Parts of the segment being written. */
  parts: Blob[];
  /** Finished segments, each a WebM file of its own. */
  segments: Blob[];
  startedAt: number;
  rotateTimer: ReturnType<typeof setInterval>;
}

let active: ActiveRecording | null = null;

async function openTabStream(streamId: string): Promise<MediaStream> {
  return navigator.mediaDevices.getUserMedia({
    audio: {
      mandatory: { chromeMediaSource: 'tab', chromeMediaSourceId: streamId }
    } as MediaTrackConstraints,
    video: false
  });
}

async function openMicStream(): Promise<MediaStream> {
  return navigator.mediaDevices.getUserMedia({
    audio: { echoCancellation: true, noiseSuppression: true },
    video: false
  });
}

/** Starts a MediaRecorder on the mix; its parts go to `active.parts`. */
function createRecorder(stream: MediaStream, onPart: (part: Blob) => void): MediaRecorder {
  const recorder = new MediaRecorder(stream, { mimeType: RECORDER_MIME_TYPE, audioBitsPerSecond: RECORDER_BITS_PER_SECOND });
  recorder.addEventListener('dataavailable', event => {
    if (event.data.size > 0) onPart(event.data);
  });
  recorder.start();
  return recorder;
}

/** Stops a MediaRecorder and resolves once its last part is in. */
function stopRecorder(recorder: MediaRecorder): Promise<void> {
  if (recorder.state === 'inactive') return Promise.resolve();
  return new Promise(resolve => {
    recorder.addEventListener('stop', () => resolve(), { once: true });
    recorder.stop();
  });
}

/** Ends the segment being written and starts the next one on the same mix. */
async function rotateSegment(recording: ActiveRecording) {
  const finished = recording.recorder;
  const parts = recording.parts;
  recording.parts = [];
  recording.recorder = createRecorder(recording.destination.stream, part => recording.parts.push(part));
  await stopRecorder(finished);
  if (parts.length > 0) recording.segments.push(new Blob(parts, { type: RECORDER_MIME_TYPE }));
}

async function startRecording(streamId: string | null, sources: RecordingSources, sessionId: string): Promise<void> {
  if (active) throw new Error('A recording is already running');
  const streams: MediaStream[] = [];
  try {
    if (sources.tab) {
      if (!streamId) throw new Error('No tab stream id');
      streams.push(await openTabStream(streamId));
    }
    if (sources.mic) {
      try {
        streams.push(await openMicStream());
      } catch (error) {
        throw new Error(`mic-denied: ${error instanceof Error ? error.message : String(error)}`);
      }
    }
  } catch (error) {
    streams.forEach(stream => stream.getTracks().forEach(track => track.stop()));
    throw error;
  }

  const context = new AudioContext();
  const destination = context.createMediaStreamDestination();
  destination.channelCount = 1;
  streams.forEach((stream, index) => {
    const source = context.createMediaStreamSource(stream);
    source.connect(destination);
    // Capturing a tab mutes it for the user: play it back. The microphone is not played back (echo).
    const isTab = sources.tab && index === 0;
    if (isTab) source.connect(context.destination);
  });

  const recording: ActiveRecording = {
    sessionId,
    streams,
    context,
    destination,
    recorder: null as unknown as MediaRecorder,
    parts: [],
    segments: [],
    startedAt: Date.now(),
    rotateTimer: setInterval(() => {
      if (active) void rotateSegment(active);
    }, RECORDER_SEGMENT_MS)
  };
  recording.recorder = createRecorder(destination.stream, part => recording.parts.push(part));
  active = recording;
}

async function stopRecording(sessionId: string): Promise<RecordingResult> {
  const recording = active;
  if (!recording || recording.sessionId !== sessionId) throw new Error('No such recording is running');
  active = null;
  clearInterval(recording.rotateTimer);
  await stopRecorder(recording.recorder);
  if (recording.parts.length > 0) recording.segments.push(new Blob(recording.parts, { type: RECORDER_MIME_TYPE }));
  recording.streams.forEach(stream => stream.getTracks().forEach(track => track.stop()));
  await recording.context.close();

  await saveAudio({ sessionId, segments: recording.segments, mimeType: RECORDER_MIME_TYPE });
  return {
    durationMs: Date.now() - recording.startedAt,
    sizeBytes: recording.segments.reduce((total, segment) => total + segment.size, 0),
    segmentCount: recording.segments.length
  };
}

/**
 * MediaRecorder and processing in the offscreen document: service workers have no DOM media APIs.
 * Called once by the offscreen entrypoint.
 */
function registerOffscreenRecorder() {
  onMessage('offscreen:start', ({ streamId, sources, sessionId }) => startRecording(streamId, sources, sessionId));
  onMessage('offscreen:stop', ({ sessionId }) => stopRecording(sessionId));
  onMessage('offscreen:process', ({ sessionId, settings }) => {
    // Answers at once; progress and the end are reported with `processing:*` messages.
    void runProcessing(sessionId, settings);
  });
}

export default registerOffscreenRecorder;
