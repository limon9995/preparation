// Route-protection helper for every dashboard page. Confirms the session cookie
// belongs to a real, currently-ADMIN user (not just "some valid token") by round-tripping
// through GET /me rather than trusting a decoded JWT payload — this also means a user who
// was demoted or banned after their token was issued gets caught here on next page load.
import { redirect } from 'next/navigation';
import type { MeResponse } from '@prepstation/shared-types';
import { apiFetch, ApiError } from './api-client';
import { clearSessionCookies, getAccessToken } from './session';

export async function requireAdmin(): Promise<MeResponse> {
  const token = await getAccessToken();
  if (!token) redirect('/login');

  try {
    const me = await apiFetch<MeResponse>('/me');
    if (me.role !== 'ADMIN') {
      await clearSessionCookies();
      redirect('/login');
    }
    return me;
  } catch (err) {
    if (err instanceof ApiError && err.status === 401) {
      await clearSessionCookies();
      redirect('/login');
    }
    throw err;
  }
}
