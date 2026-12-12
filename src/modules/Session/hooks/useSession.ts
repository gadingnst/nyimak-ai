import useSWR from 'swr';

import { getSession } from '@/packages/libs/Storage/sessions';

export function getSessionKey(id: string) {
  return ['storage:session', id] as const;
}

function useSession(id: string) {
  return useSWR(getSessionKey(id), () => getSession(id));
}

export default useSession;
