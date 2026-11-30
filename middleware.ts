import { NextResponse, type NextRequest } from 'next/server';

const workspaceOrigin = 'https://dotworkspace.vercel.app';

function isWorkspaceFrame(request: NextRequest): boolean {
  if (request.headers.get('sec-fetch-dest') !== 'iframe') return false;
  const referrer = request.headers.get('referer');
  if (!referrer) return false;
  try {
    return new URL(referrer).origin === workspaceOrigin;
  } catch {
    return false;
  }
}

export function middleware(request: NextRequest) {
  if (!isWorkspaceFrame(request)) {
    return new NextResponse('Not found', {
      status: 404,
      headers: {
        'Cache-Control': 'private, no-store',
        'Content-Type': 'text/plain; charset=utf-8',
        'X-Robots-Tag': 'noindex',
      },
    });
  }

  const response = NextResponse.next();
  response.headers.set('Content-Security-Policy', `frame-ancestors ${workspaceOrigin}`);
  response.headers.set('Cache-Control', 'private, no-store');
  response.headers.set('X-Robots-Tag', 'noindex');
  return response;
}

export const config = {
  matcher: ['/admin/:path*'],
};
