import { apiRequest, fetchCsrfCookie, type RequestOptions } from '@/lib/api/client';
import { ApiError } from '@/lib/api/errors';
import type {
  AdminInquiry,
  AdminInquiryUpdateRequest,
  AdminNote,
  AdminNoteSaveRequest,
  AdminProject,
  AdminProjectSaveRequest,
  AdminReorderItem,
  AdminUser,
  ExportFormat,
  ExportResource,
  InquiryCategory,
  InquiryStatus,
  NoteStatus,
  PaginatedMeta,
  ProjectDomain,
  ProjectStatus,
  PublicSettings,
} from '@/lib/api/types';

export { fetchCsrfCookie };

async function withCsrfRetry<T>(fn: () => Promise<T>): Promise<T> {
  try {
    return await fn();
  } catch (err) {
    if (err instanceof ApiError && err.code === 'CSRF_MISMATCH') {
      await fetchCsrfCookie();
      return fn();
    }
    throw err;
  }
}

function buildQuery(params: Record<string, string | number | undefined>): string {
  const qs = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== '') {
      qs.set(key, String(value));
    }
  }
  const str = qs.toString();
  return str ? `?${str}` : '';
}

export function loginAdmin(email: string, password: string, options?: RequestOptions) {
  return withCsrfRetry(() =>
    apiRequest<AdminUser>('/api/v1/admin/login', {
      ...options,
      method: 'POST',
      body: { email, password },
      retryDelaysMs: options?.retryDelaysMs ?? [2_000],
    }),
  );
}

export function logoutAdmin(options?: RequestOptions) {
  return withCsrfRetry(() =>
    apiRequest<void>('/api/v1/admin/logout', {
      ...options,
      method: 'POST',
      retryDelaysMs: [],
    }),
  );
}

export function getAdminMe(options?: RequestOptions) {
  return apiRequest<AdminUser>('/api/v1/admin/me', {
    ...options,
    retryDelaysMs: [],
  });
}

// Projects CMS
export interface AdminProjectQuery {
  status?: ProjectStatus;
  domain?: ProjectDomain;
  trashed?: 'only';
  page?: number;
  per_page?: number;
}

export function listAdminProjects(query: AdminProjectQuery = {}, options?: RequestOptions) {
  const qs = buildQuery({
    status: query.status,
    domain: query.domain,
    trashed: query.trashed,
    page: query.page,
    per_page: query.per_page,
  });
  return apiRequest<AdminProject[], PaginatedMeta>(`/api/v1/admin/projects${qs}`, {
    ...options,
    retryDelaysMs: [],
  });
}

export function getAdminProject(id: number, options?: RequestOptions) {
  return apiRequest<AdminProject>(`/api/v1/admin/projects/${id}`, {
    ...options,
    retryDelaysMs: [],
  });
}

export function createAdminProject(payload: AdminProjectSaveRequest, options?: RequestOptions) {
  return withCsrfRetry(() =>
    apiRequest<AdminProject>('/api/v1/admin/projects', {
      ...options,
      method: 'POST',
      body: payload,
      retryDelaysMs: [],
    }),
  );
}

export function updateAdminProject(
  id: number,
  payload: AdminProjectSaveRequest,
  options?: RequestOptions,
) {
  return withCsrfRetry(() =>
    apiRequest<AdminProject>(`/api/v1/admin/projects/${id}`, {
      ...options,
      method: 'PUT',
      body: payload,
      retryDelaysMs: [],
    }),
  );
}

export function updateAdminProjectStatus(
  id: number,
  status: ProjectStatus,
  options?: RequestOptions,
) {
  return withCsrfRetry(() =>
    apiRequest<AdminProject>(`/api/v1/admin/projects/${id}/status`, {
      ...options,
      method: 'PATCH',
      body: { status },
      retryDelaysMs: [],
    }),
  );
}

export function reorderAdminProjects(items: AdminReorderItem[], options?: RequestOptions) {
  return withCsrfRetry(() =>
    apiRequest<{ updated: number }>('/api/v1/admin/projects/reorder', {
      ...options,
      method: 'PUT',
      body: { items },
      retryDelaysMs: [],
    }),
  );
}

export function deleteAdminProject(id: number, options?: RequestOptions) {
  return withCsrfRetry(() =>
    apiRequest<void>(`/api/v1/admin/projects/${id}`, {
      ...options,
      method: 'DELETE',
      retryDelaysMs: [],
    }),
  );
}

export function restoreAdminProject(id: number, options?: RequestOptions) {
  return withCsrfRetry(() =>
    apiRequest<AdminProject>(`/api/v1/admin/projects/${id}/restore`, {
      ...options,
      method: 'POST',
      retryDelaysMs: [],
    }),
  );
}

// Notes CMS
export interface AdminNoteQuery {
  status?: NoteStatus;
  trashed?: 'only';
  page?: number;
  per_page?: number;
}

export function listAdminNotes(query: AdminNoteQuery = {}, options?: RequestOptions) {
  const qs = buildQuery({
    status: query.status,
    trashed: query.trashed,
    page: query.page,
    per_page: query.per_page,
  });
  return apiRequest<AdminNote[], PaginatedMeta>(`/api/v1/admin/notes${qs}`, {
    ...options,
    retryDelaysMs: [],
  });
}

export function getAdminNote(id: number, options?: RequestOptions) {
  return apiRequest<AdminNote>(`/api/v1/admin/notes/${id}`, {
    ...options,
    retryDelaysMs: [],
  });
}

export function createAdminNote(payload: AdminNoteSaveRequest, options?: RequestOptions) {
  return withCsrfRetry(() =>
    apiRequest<AdminNote>('/api/v1/admin/notes', {
      ...options,
      method: 'POST',
      body: payload,
      retryDelaysMs: [],
    }),
  );
}

export function updateAdminNote(
  id: number,
  payload: AdminNoteSaveRequest,
  options?: RequestOptions,
) {
  return withCsrfRetry(() =>
    apiRequest<AdminNote>(`/api/v1/admin/notes/${id}`, {
      ...options,
      method: 'PUT',
      body: payload,
      retryDelaysMs: [],
    }),
  );
}

export function updateAdminNoteStatus(id: number, status: NoteStatus, options?: RequestOptions) {
  return withCsrfRetry(() =>
    apiRequest<AdminNote>(`/api/v1/admin/notes/${id}/status`, {
      ...options,
      method: 'PATCH',
      body: { status },
      retryDelaysMs: [],
    }),
  );
}

export function deleteAdminNote(id: number, options?: RequestOptions) {
  return withCsrfRetry(() =>
    apiRequest<void>(`/api/v1/admin/notes/${id}`, {
      ...options,
      method: 'DELETE',
      retryDelaysMs: [],
    }),
  );
}

export function restoreAdminNote(id: number, options?: RequestOptions) {
  return withCsrfRetry(() =>
    apiRequest<AdminNote>(`/api/v1/admin/notes/${id}/restore`, {
      ...options,
      method: 'POST',
      retryDelaysMs: [],
    }),
  );
}

// Inquiries inbox
export interface AdminInquiryQuery {
  category?: InquiryCategory;
  status?: InquiryStatus;
  q?: string;
  page?: number;
  per_page?: number;
}

export function listAdminInquiries(query: AdminInquiryQuery = {}, options?: RequestOptions) {
  const qs = buildQuery({
    category: query.category,
    status: query.status,
    q: query.q,
    page: query.page,
    per_page: query.per_page,
  });
  return apiRequest<AdminInquiry[], PaginatedMeta>(`/api/v1/admin/inquiries${qs}`, {
    ...options,
    retryDelaysMs: [],
  });
}

export function getAdminInquiry(id: number, options?: RequestOptions) {
  return apiRequest<AdminInquiry>(`/api/v1/admin/inquiries/${id}`, {
    ...options,
    retryDelaysMs: [],
  });
}

export function updateAdminInquiry(
  id: number,
  payload: AdminInquiryUpdateRequest,
  options?: RequestOptions,
) {
  return withCsrfRetry(() =>
    apiRequest<AdminInquiry>(`/api/v1/admin/inquiries/${id}`, {
      ...options,
      method: 'PATCH',
      body: payload,
      retryDelaysMs: [],
    }),
  );
}

export function deleteAdminInquiry(id: number, options?: RequestOptions) {
  return withCsrfRetry(() =>
    apiRequest<void>(`/api/v1/admin/inquiries/${id}`, {
      ...options,
      method: 'DELETE',
      retryDelaysMs: [],
    }),
  );
}

// Site settings
export function getAdminSettings(options?: RequestOptions) {
  return apiRequest<PublicSettings>('/api/v1/admin/settings', {
    ...options,
    retryDelaysMs: [],
  });
}

export function updateAdminSetting<K extends 'cv' | 'profile'>(
  key: K,
  value: NonNullable<PublicSettings[K]>,
  options?: RequestOptions,
) {
  return withCsrfRetry(() =>
    apiRequest<{ key: K; value: NonNullable<PublicSettings[K]>; updated_at: string }>(
      `/api/v1/admin/settings/${key}`,
      {
        ...options,
        method: 'PUT',
        body: { value },
        retryDelaysMs: [],
      },
    ),
  );
}

// Backup export download (NFR-07)
export async function downloadAdminExport(
  resource: ExportResource,
  format: ExportFormat = 'json',
): Promise<void> {
  const baseUrl = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/+$/, '');
  const response = await fetch(`${baseUrl}/api/v1/admin/export/${resource}?format=${format}`, {
    method: 'GET',
    credentials: 'include',
    headers: { Accept: format === 'csv' ? 'text/csv' : 'application/json' },
  });

  if (!response.ok) {
    throw new ApiError({
      code: response.status === 401 ? 'UNAUTHENTICATED' : 'INTERNAL_ERROR',
      status: response.status,
      message: `Export failed (${response.status})`,
    });
  }

  const blob = await response.blob();
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = objectUrl;
  link.download = `portfolio-${resource}.${format}`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(objectUrl);
}
