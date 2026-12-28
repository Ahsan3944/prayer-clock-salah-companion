import { APP_CONFIG, isHttpsUrl } from '../../config/app-config';

export type ApiErrorCode =
  | 'OFFLINE'
  | 'TIMEOUT'
  | 'ABORTED'
  | 'RATE_LIMITED'
  | 'NOT_FOUND'
  | 'SERVER_ERROR'
  | 'INVALID_RESPONSE'
  | 'INSECURE_URL'
  | 'HTTP_ERROR'
  | 'NETWORK_ERROR';

export class ApiClientError extends Error {
  public readonly code: ApiErrorCode;
  public readonly status?: number;
  public readonly retryAfterMs?: number;
  public readonly url: string;

  constructor(params: {
    code: ApiErrorCode;
    message: string;
    url: string;
    status?: number;
    retryAfterMs?: number;
  }) {
    super(params.message);
    this.name = 'ApiClientError';
    this.code = params.code;
    this.url = params.url;
    this.status = params.status;
    this.retryAfterMs = params.retryAfterMs;
  }
}

export interface ApiFetchOptions {
  timeoutMs?: number;
  maxRetries?: number;
  signal?: AbortSignal;
  dedupeKey?: string;
  allowSameOrigin?: boolean;
  headers?: Record<string, string>;
}

const inFlightRequests = new Map<string, Promise<unknown>>();

function parseRetryAfter(header: string | null): number | undefined {
  if (!header) return undefined;
  const seconds = Number(header);
  if (!Number.isNaN(seconds) && seconds >= 0) {
    return Math.min(seconds * 1000, 30000);
  }
  const dateMs = Date.parse(header);
  if (!Number.isNaN(dateMs)) {
    return Math.min(Math.max(0, dateMs - Date.now()), 30000);
  }
  return undefined;
}

function sleep(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException('Aborted', 'AbortError'));
      return;
    }
    const timer = setTimeout(resolve, ms);
    const onAbort = () => {
      clearTimeout(timer);
      reject(new DOMException('Aborted', 'AbortError'));
    };
    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

function isRetryableError(err: unknown): boolean {
  if (!(err instanceof ApiClientError)) return false;
  return err.code === 'TIMEOUT' || err.code === 'SERVER_ERROR' || err.code === 'NETWORK_ERROR' || err.code === 'RATE_LIMITED';
}

export async function fetchJson<T>(url: string, options: ApiFetchOptions = {}): Promise<T> {
  const isRelative = url.startsWith('/');
  if (isRelative && !options.allowSameOrigin) {
    throw new ApiClientError({
      code: 'INSECURE_URL',
      message: 'Relative URL not explicitly permitted',
      url,
    });
  }
  if (!isRelative && !isHttpsUrl(url)) {
    throw new ApiClientError({
      code: 'INSECURE_URL',
      message: 'Only HTTPS external API URLs are permitted',
      url,
    });
  }

  const dedupeKey = options.dedupeKey || url;
  if (!options.signal && inFlightRequests.has(dedupeKey)) {
    return inFlightRequests.get(dedupeKey) as Promise<T>;
  }

  const timeoutMs = options.timeoutMs ?? APP_CONFIG.network.defaultTimeoutMs;
  const maxRetries = options.maxRetries ?? APP_CONFIG.network.maxRetries;

  const runner = async (): Promise<T> => {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      throw new ApiClientError({
        code: 'OFFLINE',
        message: 'No internet connection detected',
        url,
      });
    }

    let lastError: ApiClientError | null = null;

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      if (options.signal?.aborted) {
        throw new ApiClientError({
          code: 'ABORTED',
          message: 'Request cancelled',
          url,
        });
      }

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort('timeout'), timeoutMs);

      const handleExternalAbort = () => controller.abort('external');
      options.signal?.addEventListener('abort', handleExternalAbort, { once: true });

      try {
        const res = await fetch(url, {
          method: 'GET',
          headers: {
            Accept: 'application/json',
            ...options.headers,
          },
          signal: controller.signal,
        });

        clearTimeout(timeoutId);
        options.signal?.removeEventListener('abort', handleExternalAbort);

        if (!res.ok) {
          const retryAfterMs = parseRetryAfter(res.headers.get('Retry-After'));
          if (res.status === 429) {
            throw new ApiClientError({
              code: 'RATE_LIMITED',
              message: 'Service rate limit reached',
              status: 429,
              retryAfterMs,
              url,
            });
          }
          if (res.status === 404) {
            throw new ApiClientError({
              code: 'NOT_FOUND',
              message: 'Requested resource was not found',
              status: 404,
              url,
            });
          }
          if (res.status >= 500) {
            throw new ApiClientError({
              code: 'SERVER_ERROR',
              message: `Remote server error (${res.status})`,
              status: res.status,
              url,
            });
          }
          throw new ApiClientError({
            code: 'HTTP_ERROR',
            message: `HTTP error ${res.status}`,
            status: res.status,
            url,
          });
        }

        const contentType = res.headers.get('content-type') || '';
        if (contentType && !contentType.includes('json') && !contentType.includes('text/plain')) {
          throw new ApiClientError({
            code: 'INVALID_RESPONSE',
            message: 'Unexpected response format received from provider',
            status: res.status,
            url,
          });
        }

        let data: T;
        try {
          data = (await res.json()) as T;
        } catch {
          throw new ApiClientError({
            code: 'INVALID_RESPONSE',
            message: 'Response JSON could not be parsed',
            status: res.status,
            url,
          });
        }

        return data;
      } catch (err) {
        clearTimeout(timeoutId);
        options.signal?.removeEventListener('abort', handleExternalAbort);

        let typedError: ApiClientError;
        if (err instanceof ApiClientError) {
          typedError = err;
        } else if (options.signal?.aborted) {
          typedError = new ApiClientError({
            code: 'ABORTED',
            message: 'Request cancelled',
            url,
          });
        } else if (err instanceof Error && err.name === 'AbortError') {
          typedError = new ApiClientError({
            code: 'TIMEOUT',
            message: 'Request timed out',
            url,
          });
        } else {
          typedError = new ApiClientError({
            code: 'NETWORK_ERROR',
            message: err instanceof Error ? err.message : 'Network error',
            url,
          });
        }

        lastError = typedError;
        if (attempt < maxRetries && isRetryableError(typedError)) {
          const jitter = Math.floor(Math.random() * 250);
          const backoff = typedError.retryAfterMs ?? APP_CONFIG.network.baseRetryDelayMs * Math.pow(2, attempt) + jitter;
          await sleep(backoff, options.signal).catch(() => {
            throw new ApiClientError({
              code: 'ABORTED',
              message: 'Request cancelled during retry wait',
              url,
            });
          });
          continue;
        }

        throw typedError;
      }
    }

    throw lastError || new ApiClientError({ code: 'NETWORK_ERROR', message: 'Request failed', url });
  };

  const promise = runner().finally(() => {
    if (!options.signal) {
      inFlightRequests.delete(dedupeKey);
    }
  });

  if (!options.signal) {
    inFlightRequests.set(dedupeKey, promise);
  }

  return promise;
}
