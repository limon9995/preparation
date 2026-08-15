// BFF logout endpoint: simply drops the session cookies. apps/api has no server-side
// token revocation (JWTs are stateless), so this is purely a client-session teardown —
// the old tokens remain technically valid until they expire, same as the mobile app.
import { NextResponse } from 'next/server';
import { clearSessionCookies } from '@/lib/session';

export async function POST() {
  await clearSessionCookies();
  return NextResponse.json({ ok: true });
}
