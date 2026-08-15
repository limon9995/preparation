// BFF login endpoint: proxies credentials to apps/api's /auth/login, then stores the
// returned JWTs as httpOnly cookies instead of returning them to the browser. Also
// verifies the authenticated account is actually an ADMIN before granting a session —
// this is a shared login endpoint on the API side (any role can call it), so the
// admin-only check has to happen here.
import { NextResponse } from 'next/server';
import type { AuthTokens, MeResponse } from '@prepstation/shared-types';
import { publicApiFetch, apiFetch, ApiError } from '@/lib/api-client';
import { setSessionCookies, clearSessionCookies } from '@/lib/session';

export async function POST(request: Request) {
  const { email, password } = await request.json();

  let tokens: AuthTokens;
  try {
    tokens = await publicApiFetch<AuthTokens>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  } catch (err) {
    const status = err instanceof ApiError ? err.status : 500;
    return NextResponse.json({ message: 'Invalid email or password' }, { status });
  }

  // Stash the cookies now so the /me check below can use apiFetch's normal auth path.
  await setSessionCookies(tokens.accessToken, tokens.refreshToken);

  try {
    const me = await apiFetch<MeResponse>('/me');
    if (me.role !== 'ADMIN') {
      await clearSessionCookies();
      return NextResponse.json({ message: 'This account does not have admin access.' }, { status: 403 });
    }
  } catch {
    await clearSessionCookies();
    return NextResponse.json({ message: 'Could not verify account.' }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
