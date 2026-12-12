import useSWR from 'swr';

import { listSessions } from '@/packages/libs/Storage/sessions';

function useSessions() {
  return useSWR('storage:sessions', () => listSessions());
}

export default useSessions;
