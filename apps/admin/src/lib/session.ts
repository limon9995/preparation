// Cookie helpers for the BFF auth pattern: the admin panel's own Next.js server is the
// only place that ever touches the raw JWTs from apps/api. They're stored as httpOnly
// cookies here so client-side JS can never read them (important since this panel has
// destructive power over all app content). Server Components/Actions read these via
// getSession() and attach the access token as a Bearer header when calling apps/api.
import { cookies } from 'next/headers';

const ACCESS_COOKIE = 'ps_admin_access';
const REFRESH_COOKIE = 'ps_admin_refresh';

const COOKIE_OPTS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  path: '/',
};

/** Called by the login/refresh route handlers once apps/api has issued a fresh token pair. */
export async function setSessionCookies(accessToken: string, refreshToken: string) {
  const jar = await cookies();
  // Access token cookie lifetime tracks the JWT's own 15-minute expiry; refresh tracks 30 days.
  jar.set(ACCESS_COOKIE, accessToken, { ...COOKIE_OPTS, maxAge: 60 * 15 });
  jar.set(REFRESH_COOKIE, refreshToken, { ...COOKIE_OPTS, maxAge: 60 * 60 * 24 * 30 });
}

export async function clearSessionCookies() {
  const jar = await cookies();
  jar.delete(ACCESS_COOKIE);
  jar.delete(REFRESH_COOKIE);
}

export async function getAccessToken(): Promise<string | undefined> {
  const jar = await cookies();
  return jar.get(ACCESS_COOKIE)?.value;
}

export async function getRefreshToken(): Promise<string | undefined> {
  const jar = await cookies();
  return jar.get(REFRESH_COOKIE)?.value;
}
