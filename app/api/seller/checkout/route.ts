import { NextResponse } from 'next/server';
import { checkoutRecipient, type CheckoutState } from '@/lib/pro-checkout';
import { sellerDb } from '@/lib/seller-db';
import { verifiedSeller } from '@/lib/seller-identity';

export const runtime = 'nodejs';

export async function GET(req: Request) {
  const headers = { 'Cache-Control': 'private, no-store' };
  try {
    const seller = await verifiedSeller(req);
    if (!seller) return NextResponse.json({ error: 'Sign in first.' }, { status: 401, headers });
    const [profile] = await sellerDb<{ plan: string }[]>(
      `seller_profiles?select=plan&user_id=eq.${seller.id}&limit=1`,
    );
    const recipient = checkoutRecipient(
      process.env.SELLER_PRO_UPI_ID,
      process.env.SELLER_PRO_WHATSAPP_NUMBER,
      process.env.SELLER_PRO_PAYEE_NAME,
    );
    const data: CheckoutState = profile?.plan === 'Seller Pro'
      ? { status: 'active' }
      : recipient ? { status: 'ready', recipient, sellerEmail: seller.email } : { status: 'unavailable' };
    return NextResponse.json(data, { headers });
  } catch {
    return NextResponse.json({ error: 'Checkout could not be loaded.' }, { status: 503, headers });
  }
}
