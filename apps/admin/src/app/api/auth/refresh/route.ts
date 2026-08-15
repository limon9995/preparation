// BFF refresh endpoint, exposed for any future client-side code that needs to force a
// token refresh explicitly. Server Components/Actions don't need this directly — apiFetch
// (see lib/api-client.ts) already refreshes transparently on a 401.
import { NextResponse } from 'next/server';
import { tryRefresh } from '@/lib/api-client';

export async function POST() {
  const token = await tryRefresh();
  if (!token) return NextResponse.json({ message: 'Session expired' }, { status: 401 });
  return NextResponse.json({ ok: true });
}
