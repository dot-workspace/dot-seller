import { createHmac, timingSafeEqual } from 'node:crypto';
import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const COOKIE_NAME = 'dot_seller_admin';
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

function getSecret(): string {
  // Set ADMIN_PASSWORD in Vercel Environment Variables (Secret) for production.
  return process.env.ADMIN_PASSWORD || 'dot-admin-2026';
}

function sign(exp: number, secret: string): string {
  const payload = String(exp);
  const sig = createHmac('sha256', secret).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifyToken(token: string | undefined, secret: string): boolean {
  if (!token || !token.includes('.')) return false;
  const [expStr, sig] = token.split('.');
  const exp = Number(expStr);
  if (!Number.isFinite(exp) || Date.now() > exp) return false;
  const expected = createHmac('sha256', secret).update(expStr).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

function extractToken(req: Request): string | undefined {
  const auth = req.headers.get('authorization') || '';
  if (auth.startsWith('Bearer ')) return auth.slice(7).trim();
  const cookie = req.headers.get('cookie') || '';
  const match = cookie.match(new RegExp(`(?:^|;\\s*)${COOKIE_NAME}=([^;]+)`));
  return match?.[1];
}

export async function GET(req: Request) {
  const secret = getSecret();
  const authed = verifyToken(extractToken(req), secret);
  return NextResponse.json({
    authenticated: authed,
    usingDefaultPassword: !process.env.ADMIN_PASSWORD,
  });
}

export async function POST(req: Request) {
  const secret = getSecret();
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
