import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

interface TrackEvent {
  id: string;
  city: string;
  region: string;
  lat: number;
  lng: number;
  type: 'visitor' | 'purchase';
  ts: number;
}

// Lightweight in-memory live buffer (per Vercel serverless instance; pair with Supabase SQL for permanent history)
const liveEvents: TrackEvent[] = [];

export async function GET() {
  const cutoff = Date.now() - 30 * 60 * 1000; // last 30 mins
  const recent = liveEvents.filter((e) => e.ts >= cutoff).slice(-50);
  return NextResponse.json({ events: recent });
}

export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as { type?: 'visitor' | 'purchase' };
  const city = decodeURIComponent(req.headers.get('x-vercel-ip-city') || 'Jaipur');
  const region = decodeURIComponent(req.headers.get('x-vercel-ip-country-region') || 'Rajasthan');
  const lat = parseFloat(req.headers.get('x-vercel-ip-latitude') || '26.9124');
  const lng = parseFloat(req.headers.get('x-vercel-ip-longitude') || '75.7873');

  const ev: TrackEvent = {
    id: `live-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    city,
    region,
    lat: Number.isFinite(lat) ? lat : 26.9124,
    lng: Number.isFinite(lng) ? lng : 75.7873,
    type: body.type === 'purchase' ? 'purchase' : 'visitor',
    ts: Date.now(),
  };
  liveEvents.push(ev);
  if (liveEvents.length > 100) liveEvents.shift();

  return NextResponse.json({ ok: true, event: ev });
}
