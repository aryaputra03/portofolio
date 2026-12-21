import { ApiError } from '@/lib/api/errors';
import type { ApiErrorEnvelope, ApiMeta, ApiSuccess, ErrorCode } from '@/lib/api/types';

const DEFAULT_PUBLIC_GET_TIMEOUT_MS = 6_000;
const DEFAULT_MUTATION_TIMEOUT_MS = 20_000;
const DEFAULT_SLOW_NOTICE_MS = 2_000;
const DEFAULT_GET_RETRY_DELAYS_MS = [2_000, 4_000];

const KNOWN_ERROR_CODES = new Set<ErrorCode>([
  'UNAUTHENTICATED',
  'FORBIDDEN',
  'NOT_FOUND',
  'CSRF_MISMATCH',
  'VALIDATION_ERROR',
  'RATE_LIMITED',
  'INTERNAL_ERROR',
  'SERVICE_UNAVAILABLE',
  'NETWORK_ERROR',
  'TIMEOUT',
]);

export interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  headers?: Record<string, string>;
  timeoutMs?: number;
  retryDelaysMs?: number[];
  slowNoticeMs?: number;
  onSlow?: () => void;
  signal?: AbortSignal;
}

function getApiBaseUrl(): string {
  return (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/+$/, '');
}

function readCookie(name: string): string | null {
  if (typeof document === 'undefined') {
    return null;
  }

  const prefix = `${encodeURIComponent(name)}=`;
  const parts = document.cookie.split(';');
  for (const part of parts) {
    const trimmed = part.trim();
    if (trimmed.startsWith(prefix)) {
      return decodeURIComponent(trimmed.slice(prefix.length));
    }
  }

  return null;
}

function parseRetryAfter(headerValue: string | null): number | undefined {
  if (!headerValue) {
    return undefined;
  }

  const numeric = Number.parseInt(headerValue, 10);
  if (Number.isFinite(numeric) && numeric > 0) {
    return numeric;
  }

  const dateMs = Date.parse(headerValue);
  if (Number.isFinite(dateMs)) {
    const diffSec = Math.ceil((dateMs - Date.now()) / 1000);
    return diffSec > 0 ? diffSec : undefined;
  }

  return undefined;
}

function wait(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(signal.reason ?? new DOMException('Aborted', 'AbortError'));
      return;
    }

    const timer = window.setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);

    const onAbort = () => {
      window.clearTimeout(timer);
      reject(signal?.reason ?? new DOMException('Aborted', 'AbortError'));
    };

    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

function mapHttpStatusToCode(status: number): ErrorCode {
  switch (status) {
    case 401:
      return 'UNAUTHENTICATED';
    case 403:
      return 'FORBIDDEN';
    case 404:
      return 'NOT_FOUND';
    case 419:
      return 'CSRF_MISMATCH';
    case 422:
      return 'VALIDATION_ERROR';
    case 429:
      return 'RATE_LIMITED';
    case 503:
      return 'SERVICE_UNAVAILABLE';
    default:
      return 'INTERNAL_ERROR';
  }
}

async function parseErrorResponse(response: Response): Promise<ApiError> {
  const requestId = response.headers.get('X-Request-Id') ?? undefined;
  const retryAfterSeconds = parseRetryAfter(response.headers.get('Retry-After'));

  let body: Partial<ApiErrorEnvelope> | null = null;
  try {
    body = (await response.json()) as Partial<ApiErrorEnvelope>;
  } catch {
    body = null;
  }

  const rawCode = body?.error?.code;
  const code: ErrorCode =
    rawCode && KNOWN_ERROR_CODES.has(rawCode) ? rawCode : mapHttpStatusToCode(response.status);

  return new ApiError({
    code,
    status: response.status,
    message: body?.error?.message ?? `HTTP ${response.status}`,
    details: body?.error?.details,
    retryAfterSeconds,
    requestId: body?.meta?.request_id ?? requestId,
  });
}

async function executeOnce<T>(url: string, options: RequestOptions, timeoutMs: number): Promise<T> {
  const method = options.method ?? 'GET';
  const controller = new AbortController();
  const isMutating = method !== 'GET';

  const headers: Record<string, string> = {
    Accept: 'application/json',
    ...options.headers,
  };

  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  if (isMutating) {
    const xsrf = readCookie('XSRF-TOKEN');
    if (xsrf) {
      headers['X-XSRF-TOKEN'] = xsrf;
    }
  }

  let timedOut = false;
  const timeoutTimer = window.setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  const slowNoticeMs = options.slowNoticeMs ?? DEFAULT_SLOW_NOTICE_MS;
  const slowTimer = options.onSlow
    ? window.setTimeout(() => {
        options.onSlow?.();
      }, slowNoticeMs)
    : undefined;

  const forwardAbort = () => controller.abort(options.signal?.reason);
  options.signal?.addEventListener('abort', forwardAbort, { once: true });

  try {
    const response = await fetch(url, {
      method,
      credentials: 'include',
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      signal: controller.signal,
    });

    if (!response.ok) {
      throw await parseErrorResponse(response);
    }

    if (response.status === 204) {
      return undefined as T;
    }

    return (await response.json()) as T;
  } catch (err) {
    if (err instanceof ApiError) {
      throw err;
    }

    if (timedOut) {
      throw new ApiError({
        code: 'TIMEOUT',
        status: 0,
        message: 'Request timed out.',
      });
    }

    if (options.signal?.aborted) {
      throw err;
    }

    throw new ApiError({
      code: 'NETWORK_ERROR',
      status: 0,
      message: err instanceof Error ? err.message : 'Network error.',
    });
  } finally {
    window.clearTimeout(timeoutTimer);
    if (slowTimer !== undefined) {
      window.clearTimeout(slowTimer);
    }
    options.signal?.removeEventListener('abort', forwardAbort);
  }
}

export async function apiRequest<T, M extends ApiMeta = ApiMeta>(
  path: string,
  options: RequestOptions = {},
): Promise<ApiSuccess<T, M>> {
  const method = options.method ?? 'GET';
  const baseUrl = getApiBaseUrl();
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const url = `${baseUrl}${normalizedPath}`;

  const timeoutMs =
    options.timeoutMs ??
    (method === 'GET' ? DEFAULT_PUBLIC_GET_TIMEOUT_MS : DEFAULT_MUTATION_TIMEOUT_MS);

  // Per 04 §5.4: public GET retries twice (2s, 4s); mutations retry only if caller passes retryDelaysMs.
  const retryDelays =
    options.retryDelaysMs ?? (method === 'GET' ? DEFAULT_GET_RETRY_DELAYS_MS : []);

  let attempt = 0;
  while (true) {
    try {
      return await executeOnce<ApiSuccess<T, M>>(url, options, timeoutMs);
    } catch (err) {
      const canRetry =
        err instanceof ApiError &&
        err.code !== 'RATE_LIMITED' &&
        (method === 'GET'
          ? err.isRetryable
          : err.code === 'NETWORK_ERROR' || err.code === 'SERVICE_UNAVAILABLE');

      if (!canRetry || attempt >= retryDelays.length) {
        throw err;
      }

      const delay = retryDelays[attempt] ?? 2_000;
      attempt += 1;
      await wait(delay, options.signal);
    }
  }
}

export async function fetchCsrfCookie(): Promise<void> {
  const baseUrl = getApiBaseUrl();
  await executeOnce<void>(
    `${baseUrl}/sanctum/csrf-cookie`,
    { method: 'GET', slowNoticeMs: DEFAULT_SLOW_NOTICE_MS },
    DEFAULT_MUTATION_TIMEOUT_MS,
  );
}
