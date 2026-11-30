import { timingSafeEqual } from 'node:crypto';
import { NextResponse } from 'next/server';
import { COOKIE_NAME, SESSION_TTL_MS, getAdminPassword, isAdminRequest, sign } from '@/lib/admin-session';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  return NextResponse.json({
    authenticated: isAdminRequest(req),
    configured: Boolean(getAdminPassword()),
  });
}

export async function POST(req: Request) {
  const secret = getAdminPassword();
  if (!secret) {
    return NextResponse.json({ error: 'Admin login is not configured.' }, { status: 503 });
  }
  const body = (await req.json().catch(() => ({}))) as { password?: string };
  const input = String(body.password || '');

  const a = Buffer.from(input);
  const b = Buffer.from(secret);
  const ok = a.length === b.length && timingSafeEqual(a, b);

  if (!ok) {
    return NextResponse.json({ error: 'Incorrect admin password.' }, { status: 401 });
  }

  const exp = Date.now() + SESSION_TTL_MS;
  const token = sign(exp, secret);
  const res = NextResponse.json({ ok: true, token, expiresAt: exp });
  res.cookies.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'none',
    path: '/',
    maxAge: Math.floor(SESSION_TTL_MS / 1000),
  });
  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE_NAME, '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'none',
    path: '/',
    maxAge: 0,
  });
  return res;
}
