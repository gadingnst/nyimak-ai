import { useCallback, useEffect, useState } from 'react';

import { onMessage, sendMessage } from '@/packages/libs/Messaging/messaging';
import { INITIAL_RECORDING_STATE } from '@/packages/libs/Recorder/constants';
import type { RecordingSources, RecordingState } from '@/packages/libs/Recorder/interface';

/**
 * Recording state, read from the background (which owns it) and kept in sync with its broadcasts
 * @returns state, whether the background answered, and start/stop actions
 */
function useRecordingState() {
  const [state, setState] = useState<RecordingState>(INITIAL_RECORDING_STATE);
  const [isUnreachable, setUnreachable] = useState(false);

  useEffect(() => {
    const removeListener = onMessage('recorder:state-changed', setState);
    sendMessage('recorder:get-state')
      .then(setState)
      .catch(() => setUnreachable(true));
    return removeListener;
  }, []);

  const start = useCallback((sources: RecordingSources, tabId?: number, title?: string) => {
    return sendMessage('recorder:start', { sources, tabId, title })
      .then(setState)
      .catch(() => setUnreachable(true));
  }, []);

  const stop = useCallback(() => {
    return sendMessage('recorder:stop')
      .then(setState)
      .catch(() => setUnreachable(true));
  }, []);

  return { state, isUnreachable, start, stop };
}

export default useRecordingState;
