import { NextResponse } from 'next/server';
import { sellerDb, UUID } from '@/lib/seller-db';
import { verifiedSeller } from '@/lib/seller-identity';

export const runtime = 'nodejs';

function location(req: Request, name: string): string | null {
  const value = req.headers.get('x-vercel-ip-' + name);
  if (!value) return null;
  try { return decodeURIComponent(value).slice(0, 100); } catch { return null; }
}

function coordinate(req: Request, name: string, max: number): number | null {
  const value = location(req, name);
  const number = Number(value);
  return value && Number.isFinite(number) && Math.abs(number) <= max ? number : null;
}

export async function POST(req: Request) {
  const token = req.headers.get('authorization');
  if (!token?.startsWith('Bearer ')) return NextResponse.json({ error: 'Sign in first.' }, { status: 401 });
  const body = await req.json().catch(() => null);
  const count = body?.count ?? 0;
  const requestId = body?.requestId ?? null;
  if (!Number.isInteger(count) || count < 0 || count > 100000 ||
      (count > 0 && (typeof requestId !== 'string' || !UUID.test(requestId)))) {
    return NextResponse.json({ error: 'Invalid seller activity.' }, { status: 400 });
  }
  const visitor = req.headers.get('dnt') !== '1' && req.headers.get('sec-gpc') !== '1' &&
    typeof body?.visitor === 'string' && UUID.test(body.visitor) ? body.visitor : null;
  try {
    const user = await verifiedSeller(req);
    if (!user) return NextResponse.json({ error: 'Sign in again.' }, { status: 401 });
    await sellerDb(visitor ? 'rpc/record_seller_activity_with_traffic' : 'rpc/record_seller_activity', {
      method: 'POST',
      body: JSON.stringify({
        p_user: user.id, p_email: user.email, p_city: location(req, 'city'),
        p_region: location(req, 'country-region'), p_lat: coordinate(req, 'latitude', 90),
        p_lng: coordinate(req, 'longitude', 180), p_count: count, p_request: count ? requestId : null,
        ...(visitor ? { p_visitor: visitor } : {}),
      }),
    });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'Seller activity could not be saved.' }, { status: 503 });
  }
}
