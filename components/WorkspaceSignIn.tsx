'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { createDotIdClient, type DotSession } from '@dot-workspace/dot-id';
import { sellerRoutes } from './SellerSiteNavigation';

const SellerWorkspace = dynamic(() => import('./SellerWorkspace'), { ssr: false });

type AuthState =
  | { status: 'checking' | 'guest' | 'error' }
  | { status: 'verified'; session: DotSession };

export default function WorkspaceSignIn() {
  const [client] = useState(() => createDotIdClient({ appId: 'dot-seller' }));
  const [auth, setAuth] = useState<AuthState>({ status: 'checking' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function verify() {
      try {
        // The callback writes the handed-off session before its background app-list sync completes.
        if (location.hash.includes('dot_id=')) void client.consumeCallback().catch(() => {});
        const session = client.getSession();
        if (!session?.accessToken) {
          setAuth({ status: 'guest' });
          return;
        }

        const response = await fetch('/api/seller/session', {
          headers: { Authorization: `Bearer ${session.accessToken}` },
          cache: 'no-store',
          signal: controller.signal,
        });
        if (controller.signal.aborted) return;
        if (response.status === 401) {
          client.signOut();
          setAuth({ status: 'guest' });
          return;
        }
        if (!response.ok) throw new Error('Dot ID verification failed.');
        const verified = await response.json();
        if (controller.signal.aborted) return;
        if (verified.id !== session.user.id) {
          client.signOut();
          setAuth({ status: 'guest' });
          return;
        }
        setAuth({ status: 'verified', session });
      } catch {
        if (!controller.signal.aborted) setAuth({ status: 'error' });
      }
    }

    void verify();
    return () => controller.abort();
  }, [attempt, client]);

  function signIn() {
    client.signIn({ returnTo: location.origin + location.pathname + location.search });
  }

  function signOut() {
    client.signOut();
    setAuth({ status: 'guest' });
    location.replace('/');
  }

  if (auth.status === 'verified') {
    return <SellerWorkspace dotSession={auth.session} onSignIn={signIn} onSignOut={signOut} />;
  }

  return (
    <main className="lp-page lp-workspace-gate">
      <section className="lp-workspace-gate-card" aria-labelledby="workspace-title">
        <Link href={sellerRoutes.home} className="lp-brand">
          <img src="/favicon.svg" alt="" width={38} height={38} />
          Dot Seller
        </Link>
        <h1 id="workspace-title">Sign in to Dot Seller</h1>
        <p>Use your Dot ID to open the seller workspace and manage courier settings, print layouts and Seller Pro access.</p>
        {auth.status === 'checking' && <p role="status">Checking your session…</p>}
        {auth.status === 'error' && (
          <>
            <p role="alert">Dot ID could not verify your session. Please try again.</p>
            <button type="button" className="lp-btn primary" onClick={() => {
              setAuth({ status: 'checking' });
              setAttempt((previous) => previous + 1);
            }}>Retry session check</button>
          </>
        )}
        {auth.status === 'guest' && <button type="button" className="lp-btn primary" onClick={signIn}>Continue with Dot ID</button>}
        <div className="lp-workspace-gate-links">
          <Link href={sellerRoutes.home}>Back to Home</Link>
          <Link href={sellerRoutes.label}>Use free Label Cropper</Link>
        </div>
      </section>
    </main>
  );
}
