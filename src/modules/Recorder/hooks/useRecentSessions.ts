import useSWR from 'swr';

import { listSessions } from '@/packages/libs/Storage/sessions';

const RECENT_SESSIONS_LIMIT = 3;

function useRecentSessions() {
  return useSWR(['storage:sessions', RECENT_SESSIONS_LIMIT], () => listSessions(RECENT_SESSIONS_LIMIT));
}

export default useRecentSessions;
