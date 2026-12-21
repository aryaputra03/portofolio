import { createContext, useContext } from 'react';
import type { AdminUser } from '@/lib/api/types';

export interface AdminSessionValue {
  user: AdminUser | null;
  checking: boolean;
  setUser: (user: AdminUser | null) => void;
  logout: () => Promise<void>;
}

export const AdminSessionContext = createContext<AdminSessionValue | null>(null);

export function useAdminSession(): AdminSessionValue {
  const ctx = useContext(AdminSessionContext);
  if (!ctx) {
    throw new Error('useAdminSession must be used inside AdminSessionProvider');
  }
  return ctx;
}
