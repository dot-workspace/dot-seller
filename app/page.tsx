'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { BarChart3, Crown, PackageCheck } from 'lucide-react';
import { defineAskDobal } from '@dot-workspace/ask-dobal';
import { createDotIdClient, type DotSession } from '@dot-workspace/dot-id';
import LabelSorterTab from '@/components/LabelSorterTab';
import ProfitAnalyzerTab from '@/components/ProfitAnalyzerTab';
import ProCheckout from '@/components/ProCheckout';
import { PRO_MONTHLY_INR } from '@/lib/pro-checkout';

type Tab = 'labels' | 'profit' | 'pro';

export default function DotSellerHome() {
  const [tab, setTab] = useState<Tab>('labels');
  const [aiContext, setAiContext] = useState(
    'User is on Dot Seller (Meesho Label Sorter & Profit/RTO Analyzer). No files uploaded yet.',
  );
  const [dotSession, setDotSession] = useState<DotSession | null>(null);

  const dotClient = useMemo(() => createDotIdClient({ appId: 'dot-seller' }), []);

  useEffect(() => {
    defineAskDobal();
    if (new URLSearchParams(window.location.search).get('tab') === 'pro') setTab('pro');
    const sync = (s: DotSession | null) => {
      setDotSession(s);
    };
    sync(dotClient.getSession());
    const unsub = dotClient.onAuthChange(sync);
    dotClient.consumeCallback().then(sync);
    return unsub;
  }, [dotClient]);

  const recordActivity = useCallback(async (count = 0) => {
    if (!dotSession?.accessToken) return;
    const response = await fetch('/api/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${dotSession.accessToken}` },
      body: JSON.stringify(count ? { count, requestId: crypto.randomUUID() } : {}),
    });
    if (!response.ok) throw new Error('Seller activity could not be saved.');
  }, [dotSession?.accessToken]);

  useEffect(() => {
    void recordActivity().catch(() => {});
  }, [recordActivity]);

  const handleContext = useCallback((txt: string) => setAiContext(txt), []);
  const switchTab = useCallback((next: Tab) => {
    setTab(next);
    if (typeof window !== 'undefined') window.scrollTo(0, 0);
  }, []);

  function signInForCheckout() {
    const returnTo = new URL(window.location.href);
    returnTo.searchParams.set('tab', 'pro');
    dotClient.signIn({ returnTo: returnTo.href });
  }

  return (
    <div className="shell">
      <header className="topbar">
        <div className="brand">
          <img
            src="/favicon.svg"
            alt="Dot Seller"
            width={28}
            height={28}
          />
          <span>Dot Seller</span>
          <span className="brand-badge">Meesho Toolkit</span>
        </div>

        <nav className="tabs" aria-label="Seller tools">
          <button
            type="button"
            className={`tab${tab === 'labels' ? ' active' : ''}`}
            onClick={() => switchTab('labels')}
          >
            <PackageCheck size={16} /> Label Sorter
          </button>
          <button
            type="button"
            className={`tab${tab === 'profit' ? ' active' : ''}`}
            onClick={() => switchTab('profit')}
          >
            <BarChart3 size={16} /> Profit & RTO
          </button>
          <button
            type="button"
            className={`tab${tab === 'pro' ? ' active' : ''}`}
            onClick={() => switchTab('pro')}
          >
            <Crown size={16} /> Pro Plans
          </button>
        </nav>

        <div className="top-actions">
          {dotSession ? (
            <button
              type="button"
              className="btn sm"
              title={`Signed in as ${dotSession.user.email} — click to sign out`}
              onClick={() => dotClient.signOut()}
            >
              {dotSession.user.name} · Sign out
            </button>
          ) : (
            <button
              type="button"
              className="btn sm"
              onClick={() => dotClient.signIn({ returnTo: window.location.href })}
            >
              Sign in with Dot ID
            </button>
          )}
        </div>
      </header>

      <main className="container">
        {tab === 'labels' && <LabelSorterTab onContextChange={handleContext} onLabelsSorted={recordActivity} />}
        {tab === 'profit' && <ProfitAnalyzerTab key={dotSession?.user.id ?? 'guest'} accessToken={dotSession?.accessToken} onContextChange={handleContext} />}
        {tab === 'pro' && (
          <div className="stack">
            <div className="hero-bar">
              <div>
                <h1>Simple Pricing for Indian Sellers</h1>
                <p>Start free with daily label sorting. Upgrade when you want profit clarity, RTO alerts, and AI listing tools.</p>
              </div>
            </div>

            <div className="pricing-grid">
              <div className="plan">
                <div>
                  <span className="pill neutral">Free Forever</span>
                  <h2 style={{ margin: '10px 0 4px' }}>Starter</h2>
                  <div className="plan-price">₹0 <span>/ month</span></div>
                </div>
                <ul>
                  <li>Courier & SKU shipping label sorting (browser-side)</li>
                  <li>4×6 thermal label auto-crop</li>
                  <li>Daily SKU packing picklist CSV</li>
                  <li>Sample Profit & RTO Analyzer preview</li>
                </ul>
                <button type="button" className="btn" onClick={() => switchTab('labels')}>
                  Use Free Tools
                </button>
              </div>

              <div className="plan featured">
                <div>
                  <span className="pill good">Most Popular</span>
                  <h2 style={{ margin: '10px 0 4px' }}>Seller Pro</h2>
                  <div className="plan-price">₹{PRO_MONTHLY_INR} <span>/ month</span></div>
                </div>
                <ul>
                  <li>Unlimited Meesho Payment, RTO & Net Profit analysis</li>
                  <li>Loss-making SKU alerts & missing payout flags</li>
                  <li>Cloud-saved SKU cost sheet across devices (Dot ID)</li>
                  <li>Ask Dobal AI profit & packing assistant</li>
                  <li>Priority WhatsApp support</li>
                </ul>
                <ProCheckout key={dotSession?.user.id ?? 'guest'} accessToken={dotSession?.accessToken} onSignIn={signInForCheckout} />
              </div>

              <div className="plan">
                <div>
                  <span className="pill warn">Bundle</span>
                  <h2 style={{ margin: '10px 0 4px' }}>Growth Suite</h2>
                  <div className="plan-price">₹399 <span>/ month</span></div>
                </div>
                <ul>
                  <li>Everything in Seller Pro</li>
                  <li>Meesho Bulk Listing Studio (Excel workbook + image hosting)</li>
                  <li>AI SEO titles, keywords & bullet points via Dobal</li>
                  <li>Multi-account seller profiles</li>
                </ul>
                <a
                  className="btn"
                  href="https://listing-studio.gonesharma033.workers.dev/"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ textDecoration: 'none' }}
                >
                  Preview Listing Studio
                </a>
              </div>
            </div>

            <div className="notice">
              Uploaded files and settlement calculations stay in your browser. Seller Pro sync stores only SKU identifiers and unit costs.
            </div>
          </div>
        )}
      </main>

      <dot-ask-dobal app="dot-seller" title="Ask Dobal (Seller AI)" context={aiContext} />
    </div>
  );
}
