import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { apiRequest } from '@/lib/api/client';
import { ApiError, translateApiError } from '@/lib/api/errors';

function jsonResponse(body: unknown, status: number, headers: Record<string, string> = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', ...headers },
  });
}

describe('API client (04 §5)', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    document.cookie = 'XSRF-TOKEN=encoded%2Btoken%3D; path=/';
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('retries public GET on 503 with backoff and eventually succeeds', async () => {
    const fetchMock = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(
        jsonResponse(
          { error: { code: 'SERVICE_UNAVAILABLE', message: 'Waking' }, meta: { request_id: 'r1' } },
          503,
        ),
      )
      .mockResolvedValueOnce(
        jsonResponse(
          { data: { status: 'ok', time: '2026-12-21T00:00:00Z' }, meta: { request_id: 'r2' } },
          200,
        ),
      );

    const promise = apiRequest<{ status: string }>('/api/v1/health', { retryDelaysMs: [100] });
    await vi.advanceTimersByTimeAsync(100);
    const result = await promise;

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(result.data.status).toBe('ok');
    expect(result.meta.request_id).toBe('r2');
  });

  it('never retries 429 and parses Retry-After header', async () => {
    const fetchMock = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(
        jsonResponse(
          { error: { code: 'RATE_LIMITED', message: 'Too many' }, meta: { request_id: 'r-429' } },
          429,
          { 'Retry-After': '2400' },
        ),
      );

    await expect(
      apiRequest('/api/v1/inquiries', { method: 'POST', body: {}, retryDelaysMs: [100] }),
    ).rejects.toSatisfy((err: unknown) => {
      return (
        err instanceof ApiError &&
        err.code === 'RATE_LIMITED' &&
        err.retryAfterSeconds === 2400 &&
        err.requestId === 'r-429'
      );
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('attaches X-XSRF-TOKEN header and credentials: include on mutations', async () => {
    const fetchMock = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(
        jsonResponse({ data: { received: true }, meta: { request_id: 'r-ok' } }, 201),
      );

    await apiRequest('/api/v1/inquiries', { method: 'POST', body: { test: true } });

    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(init.credentials).toBe('include');
    expect((init.headers as Record<string, string>)['X-XSRF-TOKEN']).toBe('encoded+token=');
  });

  it('fires onSlow callback after configured threshold', async () => {
    const onSlow = vi.fn();
    vi.spyOn(globalThis, 'fetch').mockImplementation(
      () =>
        new Promise((resolve) => {
          window.setTimeout(() => {
            resolve(jsonResponse({ data: { ok: true }, meta: { request_id: 'r-slow' } }, 200));
          }, 3_000);
        }),
    );

    const promise = apiRequest('/api/v1/health', { onSlow, slowNoticeMs: 2_000, timeoutMs: 5_000 });
    await vi.advanceTimersByTimeAsync(2_000);
    expect(onSlow).toHaveBeenCalledTimes(1);

    await vi.advanceTimersByTimeAsync(1_000);
    await promise;
  });

  it('translates ApiError codes including RATE_LIMITED seconds', () => {
    const t = (key: string, vars?: Record<string, string | number>) =>
      `${key}:${vars?.seconds ?? ''}`;

    const rateErr = new ApiError({
      code: 'RATE_LIMITED',
      status: 429,
      message: 'Too many',
      retryAfterSeconds: 120,
    });
    expect(translateApiError(rateErr, t)).toBe('errors.RATE_LIMITED:120');

    const validationErr = new ApiError({
      code: 'VALIDATION_ERROR',
      status: 422,
      message: 'Invalid',
    });
    expect(translateApiError(validationErr, t)).toBe('errors.VALIDATION_ERROR:');
  });
});
