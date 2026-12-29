/**
 * Thin fetch wrapper around the Strapi REST API.
 *
 * Every service module (events.ts, categories.ts, ...) calls through
 * here instead of using fetch()/axios directly, so auth headers, the
 * base URL, and error handling live in exactly one place (per the
 * "clean API layer" requirement - no scattered fetch calls).
 */

const STRAPI_URL = process.env.NEXT_PUBLIC_STRAPI_URL || 'http://localhost:1337';

/**
 * URL used for calls made from the Next.js SERVER (NextAuth, server components).
 *
 * Node 17+ resolves "localhost" to the IPv6 address ::1 first, but Strapi listens
 * on IPv4 (0.0.0.0). A server-side fetch to http://localhost:1337 therefore fails
 * with ECONNREFUSED even though the browser (which retries IPv4) can reach it.
 * That was the root cause of "login does nothing": NextAuth's authorize() could
 * never reach Strapi, so no session was ever created. Use the IPv4 loopback for
 * server-side calls (override with STRAPI_INTERNAL_URL when deploying).
 */
const SERVER_STRAPI_URL = (process.env.STRAPI_INTERNAL_URL || STRAPI_URL).replace(
  /^(https?:\/\/)localhost(?=[:/]|$)/i,
  '$1127.0.0.1'
);

/** Base URL to use for the current runtime (browser vs Next server). */
export function strapiBaseUrl(): string {
  return typeof window === 'undefined' ? SERVER_STRAPI_URL : STRAPI_URL;
}

export const UNAUTHORIZED_EVENT = 'eventhub:unauthorized';

export class ApiError extends Error {
  status: number;
  details?: unknown;

  constructor(message: string, status: number, details?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

interface RequestOptions extends RequestInit {
  token?: string | null;
  params?: Record<string, string | number | boolean | undefined>;
  /** Abort the request after this many ms (default 15s). */
  timeoutMs?: number;
}

function buildUrl(path: string, params?: RequestOptions['params']) {
  const url = new URL(`${strapiBaseUrl()}/api${path}`);
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined) url.searchParams.set(key, String(value));
    });
  }
  return url.toString();
}

/** Human-friendly default message for an HTTP status (never exposes server internals). */
export function messageForStatus(status: number, fallback?: string): string {
  if (status === 0) return 'Cannot reach the server. Please check your connection and try again.';
  if (status === 401) return 'Your session has expired. Please log in again.';
  if (status === 403) return "You don't have permission to do that.";
  if (status === 404) return 'We could not find what you were looking for.';
  if (status === 429) return 'Too many attempts. Please wait a moment and try again.';
  if (status >= 500) return 'Something went wrong on our side. Please try again in a moment.';
  return fallback || 'Request failed. Please try again.';
}

export async function apiFetch<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { token, params, headers, timeoutMs = 15000, ...rest } = options;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  let res: Response;
  try {
    res = await fetch(buildUrl(path, params), {
      ...rest,
      signal: rest.signal ?? controller.signal,
      headers: {
        // The browser sets the multipart boundary itself for FormData.
        ...(rest.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...headers,
      },
      cache: rest.cache ?? 'no-store',
    });
  } catch {
    // Network down, DNS failure, CORS, connection refused, timeout...
    throw new ApiError(messageForStatus(0), 0);
  } finally {
    clearTimeout(timer);
  }

  let body: unknown = null;
  const text = await res.text();
  if (text) {
    try {
      body = JSON.parse(text);
    } catch {
      body = text;
    }
  }

  if (!res.ok) {
    // A 4xx with a Strapi message (validation, "already reviewed"...) is safe to show;
    // 5xx messages can leak internals, so those are replaced by a generic one.
    const serverMessage = (body as { error?: { message?: string } })?.error?.message;
    const message =
      res.status >= 500 ? messageForStatus(res.status) : serverMessage || messageForStatus(res.status, res.statusText);

    // A rejected token means the session is no longer valid - let the app log the user out.
    if (res.status === 401 && token && typeof window !== 'undefined') {
      window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));
    }
    throw new ApiError(message, res.status, body);
  }

  return body as T;
}

export function strapiMediaUrl(url?: string | null): string {
  if (!url) return '';
  if (url.startsWith('http')) return url;
  return `${STRAPI_URL}${url}`;
}

export { STRAPI_URL };
