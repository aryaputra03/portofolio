import { apiRequest, fetchCsrfCookie, type RequestOptions } from '@/lib/api/client';
import type { AdminUser } from '@/lib/api/types';

export { fetchCsrfCookie };

export function loginAdmin(email: string, password: string, options?: RequestOptions) {
  return apiRequest<AdminUser>('/api/v1/admin/login', {
    ...options,
    method: 'POST',
    body: { email, password },
    retryDelaysMs: options?.retryDelaysMs ?? [2_000],
  });
}

export function logoutAdmin(options?: RequestOptions) {
  return apiRequest<void>('/api/v1/admin/logout', {
    ...options,
    method: 'POST',
    retryDelaysMs: [],
  });
}

export function getAdminMe(options?: RequestOptions) {
  return apiRequest<AdminUser>('/api/v1/admin/me', {
    ...options,
    retryDelaysMs: [],
  });
}
