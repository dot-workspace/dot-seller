import { NextResponse } from 'next/server';
import { sellerDb } from '@/lib/seller-db';
import { verifiedSeller } from '@/lib/seller-identity';

export const runtime = 'nodejs';

function error(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}

export async function GET(req: Request) {
  try {
    const user = await verifiedSeller(req);
    if (!user) return error('Sign in to check your plan.', 401);
    const data = await sellerDb('rpc/get_seller_profit_access', {
      method: 'POST',
      body: JSON.stringify({ p_user: user.id }),
    });
    return NextResponse.json(data, { headers: { 'Cache-Control': 'private, no-store' } });
  } catch {
    return error('Seller plan could not be loaded.', 503);
  }
}

export async function POST(req: Request) {
  try {
    const user = await verifiedSeller(req);
    if (!user) return error('Sign in to save SKU costs.', 401);
    const body = await req.json().catch(() => null);
    if (typeof body?.sku !== 'string' || !body.sku.trim() || body.sku.length > 256 ||
      typeof body.cost !== 'number' || !Number.isFinite(body.cost) || body.cost < 0 || body.cost > 10000000) {
      return error('Enter a valid SKU and unit cost.', 400);
    }
    const saved = await sellerDb<boolean>('rpc/save_seller_sku_cost', {
      method: 'POST',
      body: JSON.stringify({ p_user: user.id, p_sku: body.sku, p_cost: body.cost }),
    });
    return saved ? NextResponse.json({ ok: true }) : error('SKU cost sync requires Seller Pro.', 403);
  } catch {
    return error('SKU cost could not be saved.', 503);
  }
}
