import { useCallback, useState } from 'react';

import { listModels } from '@/packages/libs/OpenAI/client';
import type { ApiConnection } from '@/packages/libs/OpenAI/interface';

export type ConnectionCheck =
  | { state: 'idle'; }
  | { state: 'checking'; }
  | { state: 'valid'; models: string[]; checkedAt: number; }
  | { state: 'invalid'; message: string; };

/** Runs `GET {base}/models` for the given connection and keeps the outcome. */
function useConnectionCheck() {
  const [check, setCheck] = useState<ConnectionCheck>({ state: 'idle' });

  const run = useCallback(async(connection: ApiConnection) => {
    setCheck({ state: 'checking' });
    try {
      const models = await listModels(connection);
      setCheck({ state: 'valid', models, checkedAt: Date.now() });
      return models;
    } catch (error) {
      setCheck({ state: 'invalid', message: error instanceof Error ? error.message : String(error) });
      return null;
    }
  }, []);

  return { check, run };
}

export default useConnectionCheck;
