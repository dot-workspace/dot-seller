import { UUID } from '@/lib/seller-db';

export async function verifiedSeller(req: Request): Promise<{ id: string; email: string } | null> {
  const token = req.headers.get('authorization');
  if (!token?.startsWith('Bearer ')) return null;
  const response = await fetch('https://dobal.vercel.app/api/dot-id/apps', {
    headers: { Authorization: token },
    cache: 'no-store',
    signal: AbortSignal.timeout(8000),
  });
  if (response.status === 401) return null;
  if (!response.ok) throw new Error('Dot ID verification unavailable');
  const { user } = await response.json();
  if (typeof user?.id !== 'string' || !UUID.test(user.id) || typeof user.email !== 'string' || !user.email) return null;
  return { id: user.id, email: user.email };
}
