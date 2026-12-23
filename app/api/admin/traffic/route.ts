import { NextResponse } from 'next/server';
import { isAdminRequest } from '@/lib/admin-session';
import { sellerDb } from '@/lib/seller-db';
import { previousTrafficRange, trafficRange, type TrafficPeriodInsights, type TrafficReport } from '@/lib/traffic';

export async function GET(request: Request) {
  const headers = { 'Cache-Control': 'private, no-store' };
  if (!isAdminRequest(request)) return NextResponse.json({ error: 'Unauthorized.' }, { status: 401, headers });
  const params = new URL(request.url).searchParams;
  const range = trafficRange(params.get('preset') ?? 'last7', params.get('start') ?? undefined, params.get('end') ?? undefined);
  if (!range) return NextResponse.json({ error: 'Choose a valid range ending today or earlier, up to 10 years.' }, { status: 400, headers });
  try {
    const previousRange = previousTrafficRange(range);
    const periodInsights = (period: { start: string; end: string }) => sellerDb<TrafficPeriodInsights>(
      'rpc/seller_traffic_period_insights',
      { method: 'POST', body: JSON.stringify({ p_start: period.start, p_end: period.end }) },
    );
    const [report, current, previous] = await Promise.all([
      sellerDb<TrafficReport>('rpc/seller_traffic_report', {
        method: 'POST',
        body: JSON.stringify({ p_start: range.start, p_end: range.end, p_bucket: range.bucket }),
      }),
      periodInsights(range),
      periodInsights(previousRange),
    ]);
    return NextResponse.json({ range, report, current, previous, previousRange }, { headers });
  } catch {
    return NextResponse.json({ error: 'Traffic data is unavailable. Check the seller database and traffic migration.' }, { status: 503, headers });
  }
}
