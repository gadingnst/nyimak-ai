import useSWR from 'swr';

import { listSessions } from '@/packages/libs/Storage/sessions';

/** Every session, read again every few seconds while one is being processed. */
function useSessions() {
  return useSWR('storage:sessions', () => listSessions(), {
    refreshInterval: sessions => (sessions?.some(session => session.status === 'processing') ? 2000 : 0)
  });
}

export default useSessions;
