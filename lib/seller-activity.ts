import { trafficVisitorId } from './traffic-client';

export async function recordSellerActivity(accessToken?: string, count = 0) {
  if (!accessToken) return;
  const visitor = trafficVisitorId();
  const response = await fetch('/api/track', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${accessToken}` },
    body: JSON.stringify({ visitor, ...(count ? { count, requestId: crypto.randomUUID() } : {}) }),
  });
  if (!response.ok) throw new Error('Seller activity could not be saved.');
}
