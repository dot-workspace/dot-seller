'use client';

import { trackTraffic } from '@/lib/traffic-client';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { BarChart3, Crown, Layers, Menu, Moon, PackageCheck, ShieldCheck, SlidersHorizontal, Sun, X } from 'lucide-react';
import { defineAskDobal } from '@dot-workspace/ask-dobal';
import type { DotSession } from '@dot-workspace/dot-id';
import LabelSorterTab from '@/components/LabelSorterTab';
import ProfitAnalyzerTab from '@/components/ProfitAnalyzerTab';
import CouriersSettingsTab from '@/components/CouriersSettingsTab';
import MergePdfTab from '@/components/MergePdfTab';
import { setPendingSortFile } from '@/lib/pending-pdf-handoff';
import ProCheckout from '@/components/ProCheckout';
import { useProfitAccess } from '@/components/useProfitAccess';
import {
  LAYOUT_PREF_KEY,
  loadCustomCouriers,
  saveCustomCouriers,
  type CustomCourier,
  type PageLayout,
} from '@/lib/label-sorter';
import { PRO_MONTHLY_INR } from '@/lib/pro-checkout';
import { recordSellerActivity } from '@/lib/seller-activity';

type Tab = 'labels' | 'merge' | 'couriers' | 'profit' | 'pro';


const HERO_COPY: Record<Tab, { kicker: string; title: string; sub: string }> = {
  labels: {
    kicker: 'Browser-Side Shipping Toolkit',
    title: 'Sort Meesho Labels in Seconds',
    sub: 'Auto-crop 4×6 thermal, 4-per-A4, or 6-per-A4 sheets, preview before printing, and export courier ZIPs — zero file uploads.',
  },
  merge: {
    kicker: 'Browser-Side PDF Toolkit',
    title: 'Merge Multiple PDFs into One',
    sub: 'Add several PDFs, drag them into the right order, pick page ranges, and download a single file — nothing is uploaded.',
  },
  couriers: {
    kicker: 'Delivery Partners & Print Setup',
    title: 'Customize Your Couriers & Print Layout',
    sub: 'Keep built-in default couriers and add your own delivery partners + choose default 4-per-A4 or 6-per-A4 paper layouts.',
  },
  profit: {
    kicker: 'Settlement & RTO Profit Engine',
    title: 'Stop Hidden RTO & Penalty Losses',
    sub: 'Upload Meesho payment sheets to see true net profit per SKU, return rates, and missing payouts instantly.',
  },
  pro: {
    kicker: 'Built for Indian E-Commerce Sellers',
    title: 'Simple, Transparent Seller Plans',
    sub: 'Start free with daily label sorting. Upgrade anytime for unlimited Profit/RTO analytics and cloud SKU costs.',
  },
};

export default function SellerWorkspace({ dotSession, onSignIn, onSignOut }: {
  dotSession: DotSession;
  onSignIn: () => void;
  onSignOut: () => void;
}) {
  const [requestedTab, setTab] = useState<Tab>('labels');
  const [trafficReady, setTrafficReady] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [customCouriers, setCustomCouriers] = useState<CustomCourier[]>([]);
  const [defaultLayout, setDefaultLayout] = useState<PageLayout>('single');
  const [aiContext, setAiContext] = useState(
    'User is on Dot Seller (Meesho Label Sorter & Profit/RTO Analyzer). No files uploaded yet.',
  );
  const accessToken = dotSession.accessToken;
  const { access, pro, refresh } = useProfitAccess(accessToken, requestedTab === 'profit' || requestedTab === 'pro');
  const tab = requestedTab === 'profit' && !pro ? 'pro' : requestedTab;
  const checkingProfit = requestedTab === 'profit' && Boolean(accessToken) && !access;


  useEffect(() => {
    setCustomCouriers(loadCustomCouriers());
    const savedLayout = window.localStorage.getItem(LAYOUT_PREF_KEY);
    if (savedLayout === 'single' || savedLayout === 'a4-4up' || savedLayout === 'a4-6up') {
      setDefaultLayout(savedLayout);
    }
    const savedTheme = window.localStorage.getItem('dot_seller:theme');
    if (savedTheme === 'dark' || savedTheme === 'light') {
      setTheme(savedTheme);
      document.documentElement.setAttribute('data-theme', savedTheme);
    }
    defineAskDobal();
    const initialTab = new URLSearchParams(window.location.search).get('tab');
    if (initialTab === 'pro' || initialTab === 'profit' || initialTab === 'couriers' || initialTab === 'merge') {
      setTab(initialTab);
    }
    setTrafficReady(true);
  }, []);

  useEffect(() => {
    if (trafficReady && !checkingProfit) trackTraffic('page_view', '/workspace/' + tab);
  }, [tab, checkingProfit, trafficReady]);

  function toggleTheme() {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    document.documentElement.setAttribute('data-theme', next);
    window.localStorage.setItem('dot_seller:theme', next);
  }

  function handleChangeCouriers(next: CustomCourier[]) {
    setCustomCouriers(next);
    saveCustomCouriers(next);
  }

  function handleChangeDefaultLayout(next: PageLayout) {
    setDefaultLayout(next);
    try {
      window.localStorage.setItem(LAYOUT_PREF_KEY, next);
    } catch {
      // ignore storage errors
    }
  }

  const recordActivity = useCallback(
    (count = 0) => recordSellerActivity(dotSession.accessToken, count),
    [dotSession.accessToken],
  );

  useEffect(() => {
    void recordActivity().catch(() => {});
  }, [recordActivity]);

  const handleContext = useCallback((txt: string) => setAiContext(txt), []);
  const switchTab = useCallback((next: Tab) => {
    setTab(next);
    setMenuOpen(false);
    const url = new URL(location.href);
    if (next === 'labels') url.searchParams.delete('tab');
    else url.searchParams.set('tab', next);
    window.history.replaceState(window.history.state, '', url);
    window.scrollTo(0, 0);
  }, []);

  const hero = HERO_COPY[tab];

  return (
    <div className="app-layout">
      {/* Mobile Top Bar */}
      <header className="mobile-bar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <button
            type="button"
            className="icon-btn"
            aria-label="Open menu"
            onClick={() => setMenuOpen(true)}
          >
            <Menu size={20} />
          </button>
          <Link href="/" className="mobile-brand-btn" aria-label="Dot Seller Home">
            <img src="/favicon.svg" alt="" width={26} height={26} />
            <strong style={{ fontSize: 16 }}>dot seller</strong>
          </Link>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <button type="button" className="btn sm" onClick={onSignOut}>
              {dotSession.user.name} · Out
            </button>

          <button type="button" className="icon-btn" onClick={toggleTheme} aria-label="Toggle theme">
            {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
          </button>
        </div>
      </header>

      {menuOpen && <div className="drawer-backdrop" onClick={() => setMenuOpen(false)} />}

      {/* Evolve-Inspired Calm Frosted Left Sidebar */}
      <aside className={`sidebar${menuOpen ? ' open' : ''}`}>
        <div className="sidebar-head">
          <Link href="/" className="brand-badge-row" aria-label="Dot Seller Home">
            <img src="/favicon.svg" alt="" width={36} height={36} />
            <div>
              <div className="brand-name">dot seller</div>
              <div className="brand-sub">meesho toolkit</div>
            </div>
          </Link>
          <button
            type="button"
            className="icon-btn drawer-close"
            aria-label="Close menu"
            onClick={() => setMenuOpen(false)}
          >
            <X size={19} />
          </button>
        </div>

        <nav className="nav-group" aria-label="Seller tools">
          <div className="nav-label">Seller Suite</div>
          <button
            type="button"
            className={`nav-item${tab === 'labels' ? ' active' : ''}`}
            onClick={() => switchTab('labels')}
          >
            <PackageCheck size={17} /> Label Sorter
          </button>
          <button
            type="button"
            className={`nav-item${tab === 'merge' ? ' active' : ''}`}
            onClick={() => switchTab('merge')}
          >
            <Layers size={17} /> Merge PDF
          </button>
          <button
            type="button"
            className={`nav-item${tab === 'couriers' ? ' active' : ''}`}
            onClick={() => switchTab('couriers')}
          >
            <SlidersHorizontal size={17} /> Couriers &amp; Print
          </button>
          <button
            type="button"
            className={`nav-item${tab === 'profit' ? ' active' : ''}`}
            onClick={() => switchTab('profit')}
          >
            <BarChart3 size={17} /> Profit &amp; RTO
          </button>
          <button
            type="button"
            className={`nav-item${tab === 'pro' ? ' active' : ''}`}
            onClick={() => switchTab('pro')}
          >
            <Crown size={17} /> Pro Plans
          </button>
        </nav>

        <nav className="nav-group" aria-label="Dot Seller website">
          <Link href="/" className="nav-item">Home</Link>
          <Link href="/meesho-label-cropper" className="nav-item">Label Cropper details</Link>
          <Link href="/meesho-profit-calculator" className="nav-item">Profit Calculator details</Link>
        </nav>

        <div className="privacy-card">
          <div className="privacy-card-title" style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <ShieldCheck size={13} /> 100% Browser-Local
          </div>
          <div className="privacy-card-main">Your PDFs stay private</div>
          <div className="privacy-card-sub">
            Label cropping &amp; payment parsing run on your device — zero order uploads.
          </div>
        </div>

        <div className="sidebar-footer">
            <button
              type="button"
              className="btn sm"
              title={`Signed in as ${dotSession.user.email} — click to sign out`}
              onClick={onSignOut}
            >
              {dotSession.user.name} · Out
            </button>

          <button type="button" className="icon-btn" onClick={toggleTheme} aria-label="Toggle theme">
            {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-area">
        <section className="hero-seller">
          <div>
            <div className="hero-kicker">{hero.kicker}</div>
            <h1>{hero.title}</h1>
            <p>{hero.sub}</p>
          </div>
          <div className="hero-actions">
            {tab !== 'labels' && (
              <button type="button" className="hero-btn white" onClick={() => switchTab('labels')}>
                <PackageCheck size={15} /> Sort Labels
              </button>
            )}
            {tab !== 'profit' && (
              <button type="button" className="hero-btn glass" onClick={() => switchTab('profit')}>
                <BarChart3 size={15} /> Profit &amp; RTO
              </button>
            )}
            {tab !== 'pro' && (
              <button type="button" className="hero-btn glass" onClick={() => switchTab('pro')}>
                <Crown size={15} /> Pro Plans
              </button>
            )}
          </div>
        </section>

        {tab === 'labels' && (
          <LabelSorterTab
            customCouriers={customCouriers}
            defaultLayout={defaultLayout}
            onOpenCouriers={() => switchTab('couriers')}
            onAddCustomCouriers={(added) => handleChangeCouriers([...customCouriers, ...added])}
            onContextChange={handleContext}
            onLabelsSorted={recordActivity}
          />
        )}
        {tab === 'merge' && (
          <MergePdfTab
            onContextChange={handleContext}
            onContinueToSort={(file) => {
              setPendingSortFile(file);
              switchTab('labels');
            }}
          />
        )}
        {tab === 'couriers' && (
          <CouriersSettingsTab
            customCouriers={customCouriers}
            onChangeCouriers={handleChangeCouriers}
            defaultLayout={defaultLayout}
            onChangeDefaultLayout={handleChangeDefaultLayout}
            onGoToSorter={() => switchTab('labels')}
          />
        )}
        {tab === 'profit' && accessToken && access?.status === 'ready' && (
          <ProfitAnalyzerTab key={dotSession.user.id} accessToken={accessToken} access={access.access}
            verifyPro={refresh} onContextChange={handleContext} />
        )}
        {checkingProfit && <p className="card" role="status">Checking Seller Pro access…</p>}
        {tab === 'pro' && !checkingProfit && (
          <div className="stack">
            <div className="pricing-grid">
              <div className="plan">
                <div>
                  <span className="pill neutral">Free Forever</span>
                  <h2 style={{ margin: '10px 0 4px' }}>Starter</h2>
                  <div className="plan-price">₹0 <span>/ month</span></div>
                </div>
                <ul>
                  <li>Courier &amp; SKU shipping label sorting (browser-side)</li>
                  <li>4×6 thermal label auto-crop &amp; 4-per-A4 mode</li>
                  <li>Daily SKU packing picklist CSV</li>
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
                  <li>Unlimited Meesho Payment, RTO &amp; Net Profit analysis</li>
                  <li>Loss-making SKU alerts &amp; missing payout flags</li>
                  <li>Cloud-saved SKU cost sheet across devices (Dot ID)</li>
                  <li>Ask Dobal AI profit &amp; packing assistant</li>
                  <li>Priority WhatsApp support</li>
                </ul>
                {requestedTab === 'profit' && (
                  <p>Profit &amp; RTO opens automatically when Seller Pro is verified.</p>
                )}
                {pro ? (
                  <button type="button" className="btn primary" onClick={() => switchTab('profit')}>
                    Open Profit &amp; RTO
                  </button>
                ) : (
                  <>
                    {access?.status === 'error' && <p role="status">Could not verify Seller Pro. You can check again below.</p>}
                    <ProCheckout key={dotSession.user.id}
                      accessToken={access?.status === 'sign-in' ? undefined : accessToken}
                      onSignIn={onSignIn}
                      onCheckAccess={refresh} />
                  </>
                )}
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
                  <li>AI SEO titles, keywords &amp; bullet points via Dobal</li>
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
