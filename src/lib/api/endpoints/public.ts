import { apiRequest, type RequestOptions } from '@/lib/api/client';
import type {
  HealthData,
  InquiryCreateRequest,
  InquiryCreateResponse,
  NoteDetail,
  NoteListItem,
  ProjectDetail,
  ProjectDomain,
  ProjectListItem,
  PublicSettings,
} from '@/lib/api/types';

export interface ProjectListQuery {
  domain?: ProjectDomain;
  featured?: boolean;
}

export function getHealth(options?: RequestOptions) {
  return apiRequest<HealthData>('/api/v1/health', options);
}

export function getProjects(query: ProjectListQuery = {}, options?: RequestOptions) {
  const params = new URLSearchParams();
  if (query.domain) {
    params.set('domain', query.domain);
  }
  if (query.featured) {
    params.set('featured', '1');
  }
  const suffix = params.toString();
  return apiRequest<ProjectListItem[]>(`/api/v1/projects${suffix ? `?${suffix}` : ''}`, options);
}

export function getProjectBySlug(slug: string, options?: RequestOptions) {
  return apiRequest<ProjectDetail>(`/api/v1/projects/${encodeURIComponent(slug)}`, options);
}

export function getNotes(options?: RequestOptions) {
  return apiRequest<NoteListItem[]>('/api/v1/notes', options);
}

export function getNoteBySlug(slug: string, options?: RequestOptions) {
  return apiRequest<NoteDetail>(`/api/v1/notes/${encodeURIComponent(slug)}`, options);
}

export function getPublicSettings(options?: RequestOptions) {
  return apiRequest<PublicSettings>('/api/v1/settings/public', options);
}

export function submitInquiry(payload: InquiryCreateRequest, options?: RequestOptions) {
  return apiRequest<InquiryCreateResponse>('/api/v1/inquiries', {
    ...options,
    method: 'POST',
    body: payload,
    retryDelaysMs: options?.retryDelaysMs ?? [2_000],
  });
}
