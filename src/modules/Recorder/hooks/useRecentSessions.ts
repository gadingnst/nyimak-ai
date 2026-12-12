import useSWR from 'swr';

import { listSessions } from '@/packages/libs/Storage/sessions';

const RECENT_SESSIONS_LIMIT = 3;

/**
 * The newest sessions, read again whenever `revision` changes (a recording saved or processed)
 * @param revision - anything that changes when the list may have
 */
function useRecentSessions(revision: string) {
  return useSWR(['storage:sessions', RECENT_SESSIONS_LIMIT, revision], () => listSessions(RECENT_SESSIONS_LIMIT));
}

export default useRecentSessions;
