import { useEffect, useState } from 'react';

export type MicPermission = 'granted' | 'denied' | 'prompt' | 'unknown';

/** Whether the extension may use the microphone, followed as it changes. */
function useMicPermission(): MicPermission {
  const [permission, setPermission] = useState<MicPermission>('unknown');

  useEffect(() => {
    let status: PermissionStatus | undefined;
    const update = () => setPermission((status?.state as MicPermission | undefined) ?? 'unknown');
    navigator.permissions.query({ name: 'microphone' as PermissionName })
      .then(result => {
        status = result;
        update();
        result.addEventListener('change', update);
      })
      .catch(() => setPermission('unknown'));
    return () => status?.removeEventListener('change', update);
  }, []);

  return permission;
}

export default useMicPermission;
