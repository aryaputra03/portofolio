import type { ErrorCode } from '@/lib/api/types';
import type { TranslationVars } from '@/lib/i18n/context';

export interface ApiErrorOptions {
  code: ErrorCode;
  status: number;
  message: string;
  details?: Record<string, string[]>;
  retryAfterSeconds?: number;
  requestId?: string;
}

export class ApiError extends Error {
  readonly code: ErrorCode;
  readonly status: number;
  readonly details?: Record<string, string[]>;
  readonly retryAfterSeconds?: number;
  readonly requestId?: string;

  constructor(options: ApiErrorOptions) {
    super(options.message);
    this.name = 'ApiError';
    this.code = options.code;
    this.status = options.status;
    this.details = options.details;
    this.retryAfterSeconds = options.retryAfterSeconds;
    this.requestId = options.requestId;
  }

  get isRetryable(): boolean {
    return (
      this.code === 'NETWORK_ERROR' ||
      this.code === 'TIMEOUT' ||
      this.code === 'SERVICE_UNAVAILABLE'
    );
  }
}

export function translateApiError(
  error: unknown,
  t: (key: string, vars?: TranslationVars) => string,
): string {
  if (!(error instanceof ApiError)) {
    return t('errors.INTERNAL_ERROR');
  }

  if (error.code === 'RATE_LIMITED') {
    if (error.retryAfterSeconds && error.retryAfterSeconds > 0) {
      return t('errors.RATE_LIMITED', { seconds: error.retryAfterSeconds });
    }
    return t('errors.RATE_LIMITED_GENERIC');
  }

  return t(`errors.${error.code}`);
}
