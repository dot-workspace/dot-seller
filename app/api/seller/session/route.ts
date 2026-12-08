import { NextResponse } from 'next/server';
import { verifiedSeller } from '@/lib/seller-identity';

export async function GET(request: Request) {
  const headers = { 'Cache-Control': 'private, no-store' };
  try {
    const seller = await verifiedSeller(request);
    if (!seller) return NextResponse.json({ error: 'Sign in to continue.' }, { status: 401, headers });
    return NextResponse.json({ id: seller.id }, { headers });
  } catch {
    return NextResponse.json({ error: 'Dot ID is temporarily unavailable.' }, { status: 503, headers });
  }
}
