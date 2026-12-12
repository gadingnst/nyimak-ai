import { onMessage } from '@/packages/libs/Messaging/messaging';

/**
 * MediaRecorder in the offscreen document: service workers have no DOM media APIs.
 * Called once by the offscreen entrypoint.
 */
function registerOffscreenRecorder() {
  onMessage('offscreen:start', ({ streamId: _streamId, sources: _sources, sessionId: _sessionId }) => {
    // TODO(recording): getUserMedia with { chromeMediaSource: 'tab', chromeMediaSourceId: streamId }
    // for the tab and/or the microphone, mix them with an AudioContext, keep the tab audible, then
    // record with RECORDER_MIME_TYPE every RECORDER_TIMESLICE_MS.
  });
  onMessage('offscreen:stop', () => {
    // TODO(recording): stop MediaRecorder and the tracks, save the Blob with Storage `saveAudio`.
  });
}

export default registerOffscreenRecorder;
