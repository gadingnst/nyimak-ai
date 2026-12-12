import { useEffect, useState } from 'react';

/**
 * Current time, refreshed every `intervalMs` while `enabled`
 * @param intervalMs - refresh interval
 * @param enabled - stop refreshing when false
 * @returns milliseconds since the Unix epoch
 */
function useNow(intervalMs = 1000, enabled = true): number {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!enabled) return;
    const timer = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(timer);
  }, [intervalMs, enabled]);

  return now;
}

export default useNow;
