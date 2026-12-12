import useSWR from 'swr';

import { getSession } from '@/packages/libs/Storage/sessions';

export function getSessionKey(id: string) {
  return ['storage:session', id] as const;
}

/** One session, read again every two seconds while it is being processed. */
function useSession(id: string) {
  return useSWR(getSessionKey(id), () => getSession(id), {
    refreshInterval: session => (session?.status === 'processing' ? 2000 : 0)
  });
}

export default useSession;
