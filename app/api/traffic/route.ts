import { sellerDb, UUID } from '@/lib/seller-db';
import { trafficActions, trafficPages } from '@/lib/traffic';

function cityName(value: string | null) {
  try {
    return decodeURIComponent(value ?? '').replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, 100) || null;
  } catch { return null; }
}

export async function POST(request: Request) {
  if (request.headers.get('origin') !== new URL(request.url).origin ||
      !request.headers.get('content-type')?.startsWith('application/json')) return new Response(null, { status: 403 });
  if (request.headers.get('dnt') === '1' || request.headers.get('sec-gpc') === '1') return new Response(null, { status: 204 });
  const agent = request.headers.get('user-agent') ?? '';
  if (/bot\b|crawler|spider|headless|preview/i.test(agent)) return new Response(null, { status: 204 });
  const reader = request.body?.getReader();
  if (!reader) return new Response(null, { status: 400 });
  let body;
  try {
    const decoder = new TextDecoder();
    let bytes = 0;
    let json = '';
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > 2048) {
        await reader.cancel();
        return new Response(null, { status: 413 });
      }
      json += decoder.decode(value, { stream: true });
    }
    body = JSON.parse(json + decoder.decode());
  } catch { return new Response(null, { status: 400 }); }
  if (![body?.id, body?.visitor, body?.session].every(value => typeof value === 'string' && UUID.test(value)) ||
      typeof body.path !== 'string' || !Object.hasOwn(trafficPages, body.path) ||
      typeof body.kind !== 'string' || (body.kind !== 'page_view' && !Object.hasOwn(trafficActions, body.kind))) {
    return new Response(null, { status: 400 });
  }
  const country = process.env.VERCEL === '1' ? request.headers.get('x-vercel-ip-country') : null;
  const source = typeof body.source === 'string' && /^[a-z0-9_.-]{1,64}$/i.test(body.source) ? body.source.toLowerCase() : null;
  const host = typeof body.referrer === 'string' && /^[a-z0-9.-]{1,125}$/i.test(body.referrer) ? body.referrer.toLowerCase() : null;
  try {
    await sellerDb('seller_traffic_events?on_conflict=id', {
      method: 'POST',
      headers: { Prefer: 'resolution=ignore-duplicates,return=minimal' },
      body: JSON.stringify({
        id: body.id, visitor_id: body.visitor, session_id: body.session,
        page: body.path, kind: body.kind, signed_in: body.signedIn === true,
        country: country && /^[A-Z]{2}$/.test(country) ? country : null,
        city: country ? cityName(request.headers.get('x-vercel-ip-city')) : null,
        device: /ipad|tablet|android(?!.*mobile)/i.test(agent) ? 'Tablet' : /mobile|iphone|android/i.test(agent) ? 'Mobile' : agent ? 'Desktop' : 'Unknown',
        source: source ? 'Campaign · ' + source : host ?? 'Direct / unknown',
      }),
    });
    return new Response(null, { status: 204 });
  } catch { return new Response(null, { status: 503 }); }
}
