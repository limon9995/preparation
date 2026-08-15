// Server-side fetch wrapper for calling apps/api from Server Components/Actions/Route
// Handlers. This is the only place in the admin panel that talks to the NestJS API —
// it attaches the Bearer token read from the httpOnly session cookie (see session.ts)
// and transparently refreshes it once on a 401 before giving up.
import { getAccessToken, getRefreshToken, setSessionCookies, clearSessionCookies } from './session';
import { ApiError } from './api-error';

const API_URL = process.env.API_URL ?? 'http://localhost:3000/api';

// Re-exported for server-side callers that already import ApiError from here — Client
// Components must import it from './api-error' directly instead (see that file's comment).
export { ApiError };

async function rawFetch(path: string, options: RequestInit, token: string | undefined) {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };
  if (token) headers.Authorization = `Bearer ${token}`;
  return fetch(`${API_URL}${path}`, { ...options, headers, cache: 'no-store' });
}

/** Attempts one silent token refresh using the stored refresh token. Returns the new access token, or null if refresh also failed (session is truly dead). Exported for the /api/auth/refresh route handler. */
export async function tryRefresh(): Promise<string | null> {
  const refreshToken = await getRefreshToken();
  if (!refreshToken) return null;

  const res = await fetch(`${API_URL}/auth/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken }),
    cache: 'no-store',
  });
  if (!res.ok) {
    await clearSessionCookies();
    return null;
  }
  const tokens = (await res.json()) as { accessToken: string; refreshToken: string };
  await setSessionCookies(tokens.accessToken, tokens.refreshToken);
  return tokens.accessToken;
}

/** Authenticated request to apps/api. Retries once after a silent refresh if the first attempt 401s. */
export async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  let token = await getAccessToken();
  let res = await rawFetch(path, options, token);

  if (res.status === 401) {
    token = (await tryRefresh()) ?? undefined;
    if (token) {
      res = await rawFetch(path, options, token);
    }
  }

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new ApiError(body.message ?? `Request failed with status ${res.status}`, res.status);
  }

  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

/**
 * Authenticated multipart upload to apps/api (e.g. /uploads/image, /uploads/document,
 * the questions bulk-import endpoint). Deliberately does NOT set a Content-Type header —
 * fetch sets the correct `multipart/form-data; boundary=...` automatically when the body
 * is a FormData instance, and hand-setting it would omit the boundary and break parsing.
 */
export async function apiUpload<T>(path: string, formData: FormData): Promise<T> {
  let token = await getAccessToken();
  const send = (t: string | undefined) =>
    fetch(`${API_URL}${path}`, {
      method: 'POST',
      headers: t ? { Authorization: `Bearer ${t}` } : undefined,
      body: formData,
      cache: 'no-store',
    });

  let res = await send(token);
  if (res.status === 401) {
    token = (await tryRefresh()) ?? undefined;
    if (token) res = await send(token);
  }

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new ApiError(body.message ?? `Upload failed with status ${res.status}`, res.status);
  }
  return res.json() as Promise<T>;
}

/** Unauthenticated request — used only by the login route handler, before a session cookie exists. */
export async function publicApiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await rawFetch(path, options, undefined);
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new ApiError(body.message ?? `Request failed with status ${res.status}`, res.status);
  }
  return res.json() as Promise<T>;
}
