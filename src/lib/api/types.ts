/**
 * Single source of truth for API types on the frontend.
 * Derived from `portfolio-api/api-contract/openapi.yaml` (v1.2.0).
 */

export type Locale = 'en' | 'id';
export type ProjectDomain = 'software-engineering' | 'data-science' | 'control-systems';
export type ProjectStatus = 'draft' | 'public' | 'restricted';
export type ProjectStatusPublic = 'public' | 'restricted';
export type NoteStatus = 'draft' | 'public';
export type InquiryCategory = 'hiring' | 'freelance' | 'nda';
export type InquiryStatus = 'new' | 'replied' | 'scheduled' | 'archived';

export type ErrorCode =
  | 'UNAUTHENTICATED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'CSRF_MISMATCH'
  | 'VALIDATION_ERROR'
  | 'RATE_LIMITED'
  | 'INTERNAL_ERROR'
  | 'SERVICE_UNAVAILABLE'
  | 'NETWORK_ERROR'
  | 'TIMEOUT';

export interface ApiMeta {
  request_id: string;
}

export interface PaginatedMeta extends ApiMeta {
  page: number;
  per_page: number;
  total: number;
  last_page: number;
}

export interface ApiSuccess<T, M extends ApiMeta = ApiMeta> {
  data: T;
  meta: M;
}

export interface ApiErrorPayload {
  code: ErrorCode;
  message: string;
  details?: Record<string, string[]>;
}

export interface ApiErrorEnvelope {
  error: ApiErrorPayload;
  meta?: ApiMeta;
}

export interface HealthData {
  status: 'ok';
  time: string;
}

export interface MetricItem {
  label: string;
  value: string;
}

export interface ProjectListTranslation {
  title: string;
  summary: string;
}

export interface ProjectPublicTranslation extends ProjectListTranslation {
  context: string | null;
  architecture: string | null;
  tradeoffs: string | null;
  results: string | null;
  metrics: MetricItem[];
}

export interface ProjectRestrictedTranslation extends ProjectListTranslation {
  restricted_summary: string | null;
}

export interface ProjectListItem {
  id: number;
  slug: string;
  domain: ProjectDomain;
  status: ProjectStatusPublic;
  is_featured: boolean;
  year: number | null;
  tech_stack: string[];
  cover_image_url: string | null;
  translations: Partial<Record<Locale, ProjectListTranslation>>;
}

export interface ProjectPublicDetail {
  id: number;
  slug: string;
  domain: ProjectDomain;
  status: 'public';
  is_featured: boolean;
  year: number | null;
  tech_stack: string[];
  cover_image_url: string | null;
  published_at: string | null;
  repo_url: string | null;
  demo_url: string | null;
  translations: Partial<Record<Locale, ProjectPublicTranslation>>;
}

export interface ProjectRestrictedDetail {
  id: number;
  slug: string;
  domain: ProjectDomain;
  status: 'restricted';
  is_featured: boolean;
  year: number | null;
  tech_stack: string[];
  cover_image_url: string | null;
  published_at: string | null;
  translations: Partial<Record<Locale, ProjectRestrictedTranslation>>;
}

export type ProjectDetail = ProjectPublicDetail | ProjectRestrictedDetail;

export interface NoteListTranslation {
  title: string;
  excerpt: string;
}

export interface NoteDetailTranslation extends NoteListTranslation {
  body: string;
}

export interface NoteListItem {
  id: number;
  slug: string;
  tags: string[];
  published_at: string | null;
  translations: Partial<Record<Locale, NoteListTranslation>>;
}

export interface NoteDetail {
  id: number;
  slug: string;
  tags: string[];
  published_at: string | null;
  translations: Partial<Record<Locale, NoteDetailTranslation>>;
}

export interface CvVariant {
  url: string;
  version: string;
  updated_at: string;
}

export interface PublicSettings {
  cv: Partial<Record<Locale, CvVariant>> | null;
  profile: {
    availability: 'open' | 'limited' | 'closed';
    github_url: string;
    linkedin_url: string;
    contact_email: string;
  } | null;
}

export interface InquiryCreateRequest {
  name: string;
  email: string;
  category: InquiryCategory;
  message: string;
  budget_range?: string | null;
  project_slug?: string | null;
  locale: Locale;
  website?: string | null;
}

export interface InquiryCreateResponse {
  received: true;
}

export interface AdminUser {
  id: number;
  name: string;
  email: string;
}

export interface AdminProjectTranslation extends ProjectListTranslation {
  restricted_summary: string | null;
  context: string | null;
  architecture: string | null;
  tradeoffs: string | null;
  results: string | null;
  metrics: MetricItem[];
}

export interface AdminProject {
  id: number;
  slug: string;
  domain: ProjectDomain;
  status: ProjectStatus;
  is_featured: boolean;
  sort_order: number;
  tech_stack: string[];
  repo_url: string | null;
  demo_url: string | null;
  cover_image_url: string | null;
  year: number | null;
  published_at: string | null;
  created_at: string | null;
  updated_at: string | null;
  deleted_at: string | null;
  translations: Partial<Record<Locale, AdminProjectTranslation>>;
}

export interface AdminNote {
  id: number;
  slug: string;
  status: NoteStatus;
  tags: string[];
  published_at: string | null;
  created_at: string | null;
  updated_at: string | null;
  deleted_at: string | null;
  translations: Partial<Record<Locale, NoteDetailTranslation>>;
}

export interface AdminInquiry {
  id: number;
  name: string;
  email: string;
  category: InquiryCategory;
  message: string;
  budget_range: string | null;
  project_id: number | null;
  project: {
    id: number;
    slug: string;
    domain: ProjectDomain;
    status: ProjectStatus;
    titles: Partial<Record<Locale, string>>;
  } | null;
  locale: Locale;
  user_agent: string | null;
  status: InquiryStatus;
  internal_notes: string | null;
  created_at: string | null;
  updated_at: string | null;
  deleted_at: string | null;
}

export interface AdminProjectSaveRequest {
  slug: string;
  domain: ProjectDomain;
  status: ProjectStatus;
  is_featured: boolean;
  sort_order: number;
  tech_stack: string[];
  repo_url: string | null;
  demo_url: string | null;
  cover_image_url: string | null;
  year: number | null;
  translations: {
    en: AdminProjectTranslation;
    id?: AdminProjectTranslation;
  };
}

export interface AdminReorderItem {
  id: number;
  sort_order: number;
  is_featured: boolean;
}

export interface AdminNoteSaveRequest {
  slug: string;
  status: NoteStatus;
  tags: string[];
  translations: {
    en: NoteDetailTranslation;
    id?: NoteDetailTranslation;
  };
}

export interface AdminInquiryUpdateRequest {
  status?: InquiryStatus;
  internal_notes?: string | null;
}

export type ExportResource = 'projects' | 'notes' | 'inquiries' | 'settings';
export type ExportFormat = 'json' | 'csv';

export interface SnapshotData {
  generated_at: string;
  source: 'api' | 'seed';
  projects: ProjectListItem[];
  notes: NoteListItem[];
  settings: PublicSettings;
}
