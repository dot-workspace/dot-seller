export const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function sellerDb<T>(path: string, init: RequestInit = {}): Promise<T> {
  const url = process.env.SELLER_SUPABASE_URL;
  const key = process.env.SELLER_SUPABASE_SECRET_KEY;
  if (!url || !key) throw new Error('Seller database configuration missing');
  const headers = new Headers(init.headers);
  headers.set('apikey', key);
  headers.set('Content-Type', 'application/json');
  const response = await fetch(new URL('/rest/v1/' + path, url), {
    ...init,
    headers,
    cache: 'no-store',
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new SellerDatabaseError(response.status);
  const body = await response.text();
  return (body ? JSON.parse(body) : undefined) as T;
}

export class SellerDatabaseError extends Error {
  constructor(readonly status: number) { super('Seller database request failed'); }
}
