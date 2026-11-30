import { createHmac, timingSafeEqual } from 'node:crypto';

export const COOKIE_NAME = 'dot_seller_admin';
export const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

export function getAdminPassword(): string | undefined {
  return process.env.ADMIN_PASSWORD || undefined;
}

export function sign(exp: number, secret: string): string {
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

export function isAdminRequest(req: Request): boolean {
  const password = getAdminPassword();
  return Boolean(password && verifyToken(extractToken(req), password));
}
