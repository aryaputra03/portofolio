import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { AdminSessionContext, type AdminSessionValue } from '@/features/admin/auth/sessionContext';
import { getAdminMe, logoutAdmin } from '@/lib/api/endpoints/admin';
import type { AdminUser } from '@/lib/api/types';

export function AdminSessionProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const controller = new AbortController();

    getAdminMe({ signal: controller.signal })
      .then((res) => {
        if (!controller.signal.aborted) {
          setUser(res.data);
          setChecking(false);
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setUser(null);
          setChecking(false);
        }
      });

    return () => controller.abort();
  }, []);

  const logout = useCallback(async () => {
    try {
      await logoutAdmin();
    } finally {
      setUser(null);
    }
  }, []);

  const value = useMemo<AdminSessionValue>(
    () => ({ user, checking, setUser, logout }),
    [user, checking, logout],
  );

  return <AdminSessionContext.Provider value={value}>{children}</AdminSessionContext.Provider>;
}
