import { useCallback, useState } from 'react';
import { useSWRConfig } from 'swr';

import type { Nullable } from '@/@types/global';
import { GeminiNotImplementedError, summarizeTranscript } from '@/packages/libs/Gemini/client';
import useSettings from '@/packages/libs/Settings/useSettings';
import type { SessionRecord } from '@/packages/libs/Storage/interface';
import { saveSession } from '@/packages/libs/Storage/sessions';

import { getSessionKey } from './useSession';

export type SummarizeErrorCode = 'missing-api-key' | 'not-implemented' | 'failed';

/**
 * Summarises a session's transcript with Gemini and stores the result on the session
 * @param session - the session shown
 */
function useSummarize(session: SessionRecord) {
  const [settings] = useSettings();
  const { mutate } = useSWRConfig();
  const [isSummarizing, setSummarizing] = useState(false);
  const [errorCode, setErrorCode] = useState<Nullable<SummarizeErrorCode>>(null);

  const summarize = useCallback(async() => {
    if (!settings.apiKey) {
      setErrorCode('missing-api-key');
      return;
    }
    setSummarizing(true);
    setErrorCode(null);
    try {
      const summary = await summarizeTranscript({
        apiKey: settings.apiKey,
        model: settings.model,
        transcript: session.transcript
      });
      await saveSession({ ...session, summary });
      await mutate(getSessionKey(session.id));
    } catch (error) {
      setErrorCode(error instanceof GeminiNotImplementedError ? 'not-implemented' : 'failed');
    } finally {
      setSummarizing(false);
    }
  }, [session, settings.apiKey, settings.model, mutate]);

  return { summarize, isSummarizing, errorCode };
}

export default useSummarize;
