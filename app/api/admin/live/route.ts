import { NextResponse } from 'next/server';
import { isAdminRequest } from '@/lib/admin-session';
import { sellerDb } from '@/lib/seller-db';

export async function GET(request: Request) {
  if (!isAdminRequest(request)) return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  const since = new Date(Date.now() - 5 * 60_000).toISOString();
  try {
    const events = await sellerDb<Array<{ visitor_id: string; device: string; page: string }>>(`seller_traffic_events?select=visitor_id,device,page&occurred_at=gte.${encodeURIComponent(since)}&order=occurred_at.desc&limit=1000`);
    const visitors = [...new Map(events.map((event) => [event.visitor_id, event])).values()];
    const grouped = (key: 'device' | 'page') => Object.entries(Object.groupBy(visitors, (event) => event[key])).map(([label, rows]) => ({ label, count: rows?.length ?? 0 }));
    return NextResponse.json({ live: visitors.length, devices: grouped('device'), pages: grouped('page') }, { headers: { 'Cache-Control': 'private, no-store' } });
  } catch { return NextResponse.json({ error: 'Live traffic unavailable.' }, { status: 503 }); }
}
