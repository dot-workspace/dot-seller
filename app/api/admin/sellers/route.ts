import { NextResponse } from 'next/server';
import { isAdminRequest } from '@/lib/admin-session';
import { sellerDb, SellerDatabaseError, UUID } from '@/lib/seller-db';

export const runtime = 'nodejs';

function error(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}

export async function GET(req: Request) {
  if (!isAdminRequest(req)) return error('Unauthorized.', 401);
  try {
    const [users, coupons, events] = await Promise.all([
      sellerDb('seller_profiles?order=created_at.desc&limit=500'),
      sellerDb('seller_coupons?order=created_at.desc&limit=500'),
      sellerDb('seller_events?select=id,user_id,event_type&event_type=in.(signup,pro_granted)&order=id.desc&limit=50'),
    ]);
    return NextResponse.json({ users, coupons, events }, { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return error('Seller database unavailable.', 503);
  }
}

export async function POST(req: Request) {
  const bearer = req.headers.get('authorization')?.startsWith('Bearer ');
  const sameOrigin = req.headers.get('origin') === new URL(req.url).origin;
  if ((!bearer && !sameOrigin) || !isAdminRequest(req)) return error('Unauthorized.', 401);
  const body = await req.json().catch(() => null);
  try {
    if (body?.action === 'plan' && typeof body.id === 'string' && UUID.test(body.id) && typeof body.grant === 'boolean') {
      const found = await sellerDb<boolean>('rpc/set_seller_pro', {
        method: 'POST', body: JSON.stringify({ p_user: body.id, p_grant: body.grant }),
      });
      if (!found) return error('Seller not found.', 404);
    } else if (typeof body?.code === 'string' && /^[A-Z0-9]{1,32}$/.test(body.code)) {
      if (body.action === 'coupon-create' && Number.isInteger(body.discount) && body.discount >= 10 && body.discount <= 249) {
        await sellerDb('seller_coupons', { method: 'POST', body: JSON.stringify({ code: body.code, discount_inr: body.discount }) });
      } else if (body.action === 'coupon-toggle' && typeof body.active === 'boolean') {
        const changed = await sellerDb<unknown[]>('seller_coupons?code=eq.' + body.code, {
          method: 'PATCH', headers: { Prefer: 'return=representation' }, body: JSON.stringify({ active: body.active }),
        });
        if (!changed.length) return error('Coupon not found.', 404);
      } else return error('Invalid coupon action.', 400);
    } else return error('Invalid seller action.', 400);
    return NextResponse.json({ ok: true });
  } catch (cause) {
    if (cause instanceof SellerDatabaseError && cause.status === 409) return error('Coupon code already exists.', 409);
    return error('Seller database update failed.', 503);
  }
}
