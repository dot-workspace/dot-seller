'use client';

import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  CreditCard,
  Globe,
  Home,
  Lock,
  LogOut,
  Moon,
  Percent,
  Plus,
  Rocket,
  Search,
  Settings,
  Sun,
  UserPlus,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import LiveGlobe, { type AstronautEvent, type GlobePin } from '@/components/LiveGlobe';
import { playPurchaseSound, playVisitorPing } from '@/lib/sound';
import './admin.css';

interface SellerProfile {
  id: string;
  name: string;
  email: string;
  city: string;
  region: string;
  lat: number;
  lng: number;
  plan: 'Starter' | 'Seller Pro' | 'Growth Suite';
  mrr: number;
  labelsSorted: number;
  online: boolean;
  joined: string;
  returning: boolean;
}

interface Coupon {
  code: string;
  discountInr: number;
  uses: number;
  active: boolean;
}

const INDIAN_CITIES = [
  { city: 'Jaipur', region: 'Rajasthan', lat: 26.9124, lng: 75.7873 },
  { city: 'Surat', region: 'Gujarat', lat: 21.1702, lng: 72.8311 },
  { city: 'New Delhi', region: 'Delhi', lat: 28.6139, lng: 77.209 },
  { city: 'Mumbai', region: 'Maharashtra', lat: 19.076, lng: 72.8777 },
  { city: 'Ahmedabad', region: 'Gujarat', lat: 23.0225, lng: 72.5714 },
  { city: 'Bengaluru', region: 'Karnataka', lat: 12.9716, lng: 77.5946 },
  { city: 'Indore', region: 'Madhya Pradesh', lat: 22.7196, lng: 75.8577 },
  { city: 'Lucknow', region: 'Uttar Pradesh', lat: 26.8467, lng: 80.9462 },
  { city: 'Kolkata', region: 'West Bengal', lat: 22.5726, lng: 88.3639 },
  { city: 'Hyderabad', region: 'Telangana', lat: 17.385, lng: 78.4867 },
];

const INITIAL_USERS: SellerProfile[] = [
  { id: 'u1', name: 'Rajesh Textiles', email: 'rajesh.surat@gmail.com', city: 'Surat', region: 'Gujarat', lat: 21.1702, lng: 72.8311, plan: 'Seller Pro', mrr: 249, labelsSorted: 1420, online: true, joined: '2026-11-24', returning: true },
  { id: 'u2', name: 'Jaipur Kurti Hub', email: 'jaipurkurti@gmail.com', city: 'Jaipur', region: 'Rajasthan', lat: 26.9124, lng: 75.7873, plan: 'Growth Suite', mrr: 399, labelsSorted: 2890, online: true, joined: '2026-11-22', returning: true },
  { id: 'u3', name: 'Karan Mobile Covers', email: 'karan.covers@gmail.com', city: 'New Delhi', region: 'Delhi', lat: 28.6139, lng: 77.209, plan: 'Seller Pro', mrr: 249, labelsSorted: 980, online: true, joined: '2026-11-26', returning: true },
  { id: 'u4', name: 'Asha Fashion Mart', email: 'ashafashion@gmail.com', city: 'Ahmedabad', region: 'Gujarat', lat: 23.0225, lng: 72.5714, plan: 'Starter', mrr: 0, labelsSorted: 210, online: true, joined: '2026-11-29', returning: false },
  { id: 'u5', name: 'Vikram Gadgets', email: 'vikram.tech@gmail.com', city: 'Mumbai', region: 'Maharashtra', lat: 19.076, lng: 72.8777, plan: 'Starter', mrr: 0, labelsSorted: 145, online: false, joined: '2026-11-28', returning: false },
  { id: 'u6', name: 'Shreeji Home Decor', email: 'shreeji.decor@gmail.com', city: 'Indore', region: 'Madhya Pradesh', lat: 22.7196, lng: 75.8577, plan: 'Seller Pro', mrr: 249, labelsSorted: 640, online: false, joined: '2026-11-25', returning: true },
];

const INITIAL_COUPONS: Coupon[] = [
  { code: 'MEESHO50', discountInr: 50, uses: 14, active: true },
  { code: 'LAUNCH100', discountInr: 100, uses: 6, active: true },
  { code: 'DIWALI2026', discountInr: 75, uses: 0, active: false },
];

const WORKSPACE_APPS = [
  { id: 'dot-seller', name: 'Dot Seller', href: 'https://dotworkspace.vercel.app/dot-seller/admin' },
  { id: 'dot-notes', name: 'Dot Notes', href: 'https://dotworkspace.vercel.app/dot-notes/admin' },
  { id: 'dobal', name: 'Dobal AI', href: 'https://dotworkspace.vercel.app/dobal/admin' },
  { id: 'gather', name: 'Gather', href: 'https://dotworkspace.vercel.app/gather/admin' },
  { id: 'drivepool', name: 'Drivepool', href: 'https://dotworkspace.vercel.app/drivepool/admin' },
];

type Section = 'home' | 'orders' | 'users' | 'live' | 'reports' | 'discounts' | 'settings';
const TOKEN_KEY = 'dot_seller:admin_token:v1';

export default function AdminDashboardPage() {
  const [authState, setAuthState] = useState<'checking' | 'locked' | 'unlocked'>('checking');
  const [usingDefaultPwd, setUsingDefaultPwd] = useState(false);
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authBusy, setAuthBusy] = useState(false);

  const [dark, setDark] = useState(false);
  const [soundOn, setSoundOn] = useState(true);
  const [section, setSection] = useState<Section>('live');
  const [zoom, setZoom] = useState(1);
  const [search, setSearch] = useState('');
  const [planFilter, setPlanFilter] = useState<'ALL' | 'Starter' | 'Seller Pro' | 'Growth Suite'>('ALL');
  const [users, setUsers] = useState<SellerProfile[]>(INITIAL_USERS);
  const [coupons, setCoupons] = useState<Coupon[]>(INITIAL_COUPONS);
  const [newCode, setNewCode] = useState('');
  const [newDiscount, setNewDiscount] = useState(50);
  const [sessionsCount, setSessionsCount] = useState(24);
  const [viewingPricing, setViewingPricing] = useState(3);
  const [astronautEvent, setAstronautEvent] = useState<AstronautEvent | null>(null);
  const [focusTarget, setFocusTarget] = useState<{ lat: number; lng: number } | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Verify admin session on load (works both directly & inside dotworkspace.vercel.app/dot-seller/admin)
  useEffect(() => {
    const saved = typeof window !== 'undefined' ? window.sessionStorage.getItem(TOKEN_KEY) : null;
    fetch('/api/admin/auth', {
      headers: saved ? { Authorization: `Bearer ${saved}` } : undefined,
      cache: 'no-store',
    })
      .then((r) => r.json())
      .then((d: { authenticated?: boolean; usingDefaultPassword?: boolean }) => {
        setUsingDefaultPwd(Boolean(d.usingDefaultPassword));
        setAuthState(d.authenticated ? 'unlocked' : 'locked');
      })
      .catch(() => setAuthState('locked'));
  }, []);

  async function handleUnlock(e: FormEvent) {
    e.preventDefault();
    setAuthError('');
    setAuthBusy(true);
    try {
      const res = await fetch('/api/admin/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = (await res.json()) as { ok?: boolean; token?: string; error?: string };
      if (!res.ok || !data.ok) {
        setAuthError(data.error || 'Incorrect password.');
        return;
      }
      if (data.token) window.sessionStorage.setItem(TOKEN_KEY, data.token);
      setPassword('');
      setAuthState('unlocked');
    } catch {
      setAuthError('Could not verify password.');
    } finally {
      setAuthBusy(false);
    }
  }

  async function handleLock() {
    window.sessionStorage.removeItem(TOKEN_KEY);
    await fetch('/api/admin/auth', { method: 'DELETE' }).catch(() => {});
    setAuthState('locked');
  }

  // Poll live Vercel geolocation pings
  useEffect(() => {
    if (authState !== 'unlocked') return;
    let active = true;
    const poll = async () => {
      try {
        const res = await fetch('/api/track', { cache: 'no-store' });
        if (!res.ok) return;
        const data = (await res.json()) as {
          events?: { id: string; city: string; region: string; lat: number; lng: number; ts: number }[];
        };
        if (!active || !data.events?.length) return;
        setUsers((prev) => {
          const existing = new Set(prev.map((u) => u.id));
          const added: SellerProfile[] = [];
          for (const ev of data.events!) {
            if (existing.has(ev.id)) continue;
            added.push({
              id: ev.id,
              name: `Live Seller (${ev.city})`,
              email: 'guest@dot-seller',
              city: ev.city,
              region: ev.region,
              lat: ev.lat,
              lng: ev.lng,
              plan: 'Starter',
              mrr: 0,
              labelsSorted: 0,
              online: true,
              joined: new Date(ev.ts).toISOString().slice(0, 10),
              returning: false,
            });
          }
          return added.length ? [...added, ...prev] : prev;
        });
      } catch {
        // ignore
      }
    };
    poll();
    const t = setInterval(poll, 12000);
    return () => { active = false; clearInterval(t); };
  }, [authState]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 4200);
  };

  function simulateVisitor() {
    const loc = INDIAN_CITIES[Math.floor(Math.random() * INDIAN_CITIES.length)];
    const next: SellerProfile = {
      id: `vis-${Date.now()}`,
      name: `New Seller (${loc.city})`,
      email: `seller.${loc.city.toLowerCase().replace(/\s+/g, '')}@gmail.com`,
      city: loc.city,
      region: loc.region,
      lat: loc.lat,
      lng: loc.lng,
      plan: 'Starter',
      mrr: 0,
      labelsSorted: 0,
      online: true,
      joined: new Date().toISOString().slice(0, 10),
      returning: false,
    };
    setUsers((prev) => [next, ...prev]);
    setSessionsCount((c) => c + 1);
    setViewingPricing((c) => c + 1);
    setFocusTarget({ lat: loc.lat, lng: loc.lng });
    if (soundOn) playVisitorPing();
    showToast(`🌐 New visitor live from ${loc.city}, ${loc.region}`);
  }

  function simulatePurchase() {
    const loc = INDIAN_CITIES[Math.floor(Math.random() * INDIAN_CITIES.length)];
    const isGrowth = Math.random() > 0.6;
    const plan = isGrowth ? 'Growth Suite' : 'Seller Pro';
    const mrr = isGrowth ? 399 : 249;
    const buyer: SellerProfile = {
      id: `pro-${Date.now()}`,
      name: `${loc.city} Enterprise`,
      email: `owner.${loc.city.toLowerCase().replace(/\s+/g, '')}@gmail.com`,
      city: loc.city,
      region: loc.region,
      lat: loc.lat,
      lng: loc.lng,
      plan,
      mrr,
      labelsSorted: 50,
      online: true,
      joined: new Date().toISOString().slice(0, 10),
      returning: false,
    };
    setUsers((prev) => [buyer, ...prev]);
    setSessionsCount((c) => c + 1);
    setSection('live');
    setAstronautEvent({ id: Date.now(), lat: loc.lat, lng: loc.lng, city: loc.city, amount: `₹${mrr}`, plan });
    if (soundOn) playPurchaseSound();
    showToast(`🧑‍🚀 New ${plan} Purchase (₹${mrr}) from ${loc.city}, ${loc.region}!`);
  }

  function toggleUserPlan(userId: string) {
    setUsers((prev) =>
      prev.map((u) => {
        if (u.id !== userId) return u;
        if (u.mrr > 0) return { ...u, plan: 'Starter', mrr: 0 };
        return { ...u, plan: 'Seller Pro', mrr: 249 };
      }),
    );
  }

  function addCoupon(e: FormEvent) {
    e.preventDefault();
    const clean = newCode.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (!clean) return;
    setCoupons((prev) => [{ code: clean, discountInr: Math.max(10, newDiscount), uses: 0, active: true }, ...prev]);
    setNewCode('');
  }

  const stats = useMemo(() => {
    const onlineUsers = users.filter((u) => u.online);
    const paidUsers = users.filter((u) => u.mrr > 0);
    const totalSales = paidUsers.reduce((s, u) => s + u.mrr, 0);
    const totalLabels = users.reduce((s, u) => s + u.labelsSorted, 0);
    const locMap = new Map<string, { label: string; count: number; lat: number; lng: number }>();
    for (const u of users) {
      const key = `${u.region} · ${u.city}`;
      const cur = locMap.get(key) ?? { label: `India · ${u.region} · ${u.city}`, count: 0, lat: u.lat, lng: u.lng };
      cur.count += 1;
      locMap.set(key, cur);
    }
    const locations = [...locMap.values()].sort((a, b) => b.count - a.count);
    const maxLoc = Math.max(1, locations[0]?.count ?? 1);
    const convRate = users.length ? ((paidUsers.length / users.length) * 100).toFixed(1) : '0.0';
    return {
      visitorsNow: onlineUsers.length,
      totalSales,
      paidOrders: paidUsers.length,
      totalLabels,
      locations,
      maxLoc,
      convRate,
      newCount: users.filter((u) => !u.returning).length,
      returningCount: users.filter((u) => u.returning).length,
    };
  }, [users]);

  const pins: GlobePin[] = useMemo(
    () =>
      users
        .filter((u) => u.online || u.mrr > 0)
        .map((u) => ({
          id: u.id,
          city: u.city,
          region: u.region,
          lat: u.lat,
          lng: u.lng,
          type: u.mrr > 0 ? 'purchase' : 'visitor',
          createdAt: Date.now(),
        })),
    [users],
  );

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      if (planFilter !== 'ALL' && u.plan !== planFilter) return false;
      if (!q) return true;
      return (
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.city.toLowerCase().includes(q) ||
        u.region.toLowerCase().includes(q)
      );
    });
  }, [users, search, planFilter]);

  if (authState === 'checking') {
    return <div className="lock-screen"><p style={{ color: '#94a3b8' }}>Checking admin session…</p></div>;
  }

  if (authState === 'locked') {
    return (
      <div className="lock-screen">
        <div className="lock-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
            <img src="/favicon.svg" alt="" width={28} height={28} />
            <div>
              <strong style={{ fontSize: 16, display: 'block' }}>Dot Seller Admin</strong>
              <span style={{ fontSize: 12, color: '#94a3b8' }}>Dot Workspace Owner Console</span>
            </div>
          </div>

          <h1 style={{ fontSize: 20, margin: '0 0 6px' }}>Enter Admin Password</h1>
          <p style={{ fontSize: 13, color: '#94a3b8', margin: '0 0 18px' }}>
            Protected live analytics, seller profiles, and revenue controls.
          </p>

          <form onSubmit={handleUnlock} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <input
              type="password"
              required
              autoFocus
              placeholder="Admin password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={{
                padding: '11px 14px', borderRadius: 11,
                border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(0,0,0,0.3)',
                color: '#fff', fontSize: 14, outline: 'none',
              }}
            />
            <button
              type="submit"
              disabled={authBusy}
              style={{
                padding: '11px 16px', borderRadius: 11, border: 0,
                background: '#8b5cf6', color: '#fff', fontWeight: 600, fontSize: 14, cursor: 'pointer',
                display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8,
              }}
            >
              <Lock size={15} /> {authBusy ? 'Verifying…' : 'Unlock Dashboard'}
            </button>
          </form>

          {authError && <p style={{ color: '#fca5a5', fontSize: 13, marginTop: 12 }}>{authError}</p>}
          {usingDefaultPwd && (
            <p style={{ color: '#fde68a', fontSize: 12, marginTop: 14, lineHeight: 1.5 }}>
              Tip: Set <code>ADMIN_PASSWORD</code> in Vercel → Dot Seller → Environment Variables to replace the default password.
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="admin-shell" data-theme={dark ? 'dark' : 'light'}>
      {/* Dark Shopify-style Left Navigation Rail */}
      <aside className="rail">
        <div className="rail-brand">
          <img src="/favicon.svg" alt="" width={24} height={24} />
          <span>Dot Seller</span>
        </div>

        <div className="rail-search">
          <Search size={13} color="#94a3b8" />
          <input
            type="text"
            placeholder="Search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              const hit = INDIAN_CITIES.find((c) => c.city.toLowerCase().includes(e.target.value.toLowerCase()));
              if (e.target.value.length >= 3 && hit) setFocusTarget({ lat: hit.lat, lng: hit.lng });
            }}
          />
          <kbd>⌘K</kbd>
        </div>

        <nav className="rail-nav">
          <button type="button" className={`rail-item${section === 'home' ? ' active' : ''}`} onClick={() => setSection('home')}>
            <Home size={15} /> Home
          </button>
          <button type="button" className={`rail-item${section === 'orders' ? ' active' : ''}`} onClick={() => setSection('orders')}>
            <CreditCard size={15} /> Orders & Plans
            <span className="rail-badge">{stats.paidOrders}</span>
          </button>
          <button type="button" className={`rail-item${section === 'users' ? ' active' : ''}`} onClick={() => setSection('users')}>
            <Users size={15} /> Sellers & Users
          </button>
          <button type="button" className={`rail-item${section === 'discounts' ? ' active' : ''}`} onClick={() => setSection('discounts')}>
            <Percent size={15} /> Discounts
          </button>

          <div className="rail-section">Analytics</div>
          <button type="button" className={`rail-item sub${section === 'reports' ? ' active' : ''}`} onClick={() => setSection('reports')}>
            <BarChart3 size={14} /> Reports
          </button>
          <button type="button" className={`rail-item sub${section === 'live' ? ' active' : ''}`} onClick={() => setSection('live')}>
            <Globe size={14} /> Live View
          </button>

          <div className="rail-section">Dot Workspace Admins</div>
          {WORKSPACE_APPS.map((app) => (
            <a
              key={app.id}
              href={app.href}
              target="_top"
              className={`rail-item${app.id === 'dot-seller' ? ' active' : ''}`}
              style={app.id === 'dot-seller' ? { background: 'rgba(139,92,246,0.18)', color: '#ddd6fe' } : undefined}
            >
              <span style={{ width: 7, height: 7, borderRadius: '50%', background: app.id === 'dot-seller' ? '#a78bfa' : '#52525b' }} />
              {app.name}
            </a>
          ))}
        </nav>

        <div className="rail-footer">
          <button type="button" className={`rail-item${section === 'settings' ? ' active' : ''}`} onClick={() => setSection('settings')}>
            <Settings size={15} /> Settings
          </button>
          <button type="button" className="rail-item" onClick={handleLock}>
            <LogOut size={15} /> Lock Admin
          </button>
        </div>
      </aside>

      {/* Main Rounded Content Workspace */}
      <div className="main-canvas">
        <header className="canvas-topbar">
          <div className="canvas-title">
            {section === 'live' ? (
              <>
                <Globe size={16} />
                <span>Live View</span>
                <span className="live-dot" />
                <span style={{ fontSize: 12, color: 'var(--a-muted)', fontWeight: 500 }}>Just now</span>
              </>
            ) : (
              <span style={{ textTransform: 'capitalize' }}>
                {section === 'orders' ? 'Orders & Plans' : section === 'users' ? 'Sellers & Users' : section}
              </span>
            )}
          </div>

          <div className="topbar-controls">
            <button type="button" className="a-btn" onClick={simulateVisitor} title="Simulate new live visitor">
              <UserPlus size={14} /> Visitor
            </button>
            <button type="button" className="a-btn accent" onClick={simulatePurchase} title="Trigger Astronaut + Purchase Sound">
              <Rocket size={14} /> Test Purchase
            </button>
            <button type="button" className="a-btn" onClick={() => setSoundOn((s) => !s)} aria-label="Toggle sound">
              {soundOn ? <Volume2 size={15} /> : <VolumeX size={15} />}
            </button>
            <button type="button" className="a-btn" onClick={() => setDark((d) => !d)} aria-label="Toggle theme">
              {dark ? <Sun size={15} /> : <Moon size={15} />}
            </button>
          </div>
        </header>

        {section === 'live' && (
          <div className="live-grid">
            <aside className="live-sidebar">
              <div className="kpi-2x2">
                <div className="a-card">
                  <div className="kpi-title">Visitors right now</div>
                  <div className="kpi-number">{stats.visitorsNow}</div>
                </div>
                <div className="a-card">
                  <div className="kpi-title">Total sales</div>
                  <div className="kpi-number">₹{stats.totalSales.toLocaleString('en-IN')}</div>
                </div>
                <div className="a-card">
                  <div className="kpi-title">Sessions</div>
                  <div className="kpi-number">
                    {sessionsCount}
                    <span className="kpi-trend">↗ 142%</span>
                  </div>
                </div>
                <div className="a-card">
                  <div className="kpi-title">Orders</div>
                  <div className="kpi-number">{stats.paidOrders}</div>
                </div>
              </div>

              <div className="a-card">
                <div className="kpi-title">Customer behavior</div>
                <div className="behavior-cols">
                  <div className="behavior-col">
                    <div className="behavior-label">Active tools</div>
                    <div className="behavior-val">{stats.visitorsNow}</div>
                  </div>
                  <div className="behavior-col">
                    <div className="behavior-label">Viewing Pro</div>
                    <div className="behavior-val">{viewingPricing}</div>
                  </div>
                  <div className="behavior-col">
                    <div className="behavior-label">Purchased</div>
                    <div className="behavior-val">{stats.paidOrders}</div>
                  </div>
                </div>
              </div>

              <div className="a-card">
                <div className="kpi-title">Sessions by location</div>
                {stats.locations.slice(0, 6).map((loc) => (
                  <div
                    key={loc.label}
                    className="loc-row"
                    onClick={() => setFocusTarget({ lat: loc.lat, lng: loc.lng })}
                  >
                    <div className="loc-name">{loc.label}</div>
                    <div className="loc-bar-wrap">
                      <div className="loc-bar" style={{ width: `${Math.max(12, (loc.count / stats.maxLoc) * 84)}%` }} />
                      <span className="loc-count">{loc.count}</span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="a-card">
                <div className="kpi-title">New vs returning sellers</div>
                <div className="behavior-cols" style={{ gridTemplateColumns: '1fr 1fr' }}>
                  <div className="behavior-col">
                    <div className="behavior-label">New sellers</div>
                    <div className="behavior-val">{stats.newCount}</div>
                  </div>
                  <div className="behavior-col">
                    <div className="behavior-label">Returning</div>
                    <div className="behavior-val">{stats.returningCount}</div>
                  </div>
                </div>
              </div>
            </aside>

            <section className="globe-stage">
              {toast && <div className="globe-toast">{toast}</div>}
              <LiveGlobe
                pins={pins}
                dark={dark}
                zoom={zoom}
                astronautEvent={astronautEvent}
                focusTarget={focusTarget}
              />
              <div className="globe-legend">
                <span className="legend-pill">
                  <span className="legend-dot" style={{ background: '#8b5cf6' }} /> Orders
                </span>
                <span className="legend-pill">
                  <span className="legend-dot" style={{ background: '#0ea5e9' }} /> Visitors right now
                </span>
              </div>
              <div className="globe-zoom">
                <button type="button" onClick={() => setZoom((z) => Math.min(1.5, z + 0.15))} aria-label="Zoom in">+</button>
                <button type="button" onClick={() => setZoom((z) => Math.max(0.75, z - 0.15))} aria-label="Zoom out">−</button>
              </div>
            </section>
          </div>
        )}

        {section === 'home' && (
          <main className="page-pad">
            <div className="kpi-4">
              <div className="a-card">
                <div className="kpi-title">Monthly Revenue (MRR)</div>
                <div className="kpi-number">₹{stats.totalSales.toLocaleString('en-IN')}</div>
                <div className="kpi-sub">{stats.paidOrders} active paid plans</div>
              </div>
              <div className="a-card">
                <div className="kpi-title">Total Registered Sellers</div>
                <div className="kpi-number">{users.length}</div>
                <div className="kpi-sub">{stats.visitorsNow} online right now</div>
              </div>
              <div className="a-card">
                <div className="kpi-title">Labels Sorted (All Sellers)</div>
                <div className="kpi-number">{stats.totalLabels.toLocaleString('en-IN')}</div>
                <div className="kpi-sub">100% browser-side (₹0 compute cost)</div>
              </div>
              <div className="a-card">
                <div className="kpi-title">Free → Pro Conversion</div>
                <div className="kpi-number">{stats.convRate}%</div>
                <div className="kpi-sub">Target benchmark: 8–15%</div>
              </div>
            </div>

            <div className="grid-2">
              <div className="a-card">
                <h3 style={{ margin: '0 0 12px', fontSize: 15 }}>Recent Seller Signups & Upgrades</h3>
                <table className="admin-table">
                  <thead><tr><th>Seller</th><th>City</th><th>Plan</th></tr></thead>
                  <tbody>
                    {users.slice(0, 5).map((u) => (
                      <tr key={u.id}>
                        <td><strong>{u.name}</strong></td>
                        <td>{u.city}</td>
                        <td><span className={`plan-tag ${u.plan === 'Seller Pro' ? 'pro' : u.plan === 'Growth Suite' ? 'growth' : 'starter'}`}>{u.plan}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="a-card">
                <h3 style={{ margin: '0 0 12px', fontSize: 15 }}>Quick Owner Actions</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <button type="button" className="a-btn accent" onClick={simulatePurchase}>
                    <Rocket size={15} /> Test Live Globe Astronaut + Purchase Sound
                  </button>
                  <button type="button" className="a-btn" onClick={() => setSection('users')}>
                    <Users size={15} /> Manage Sellers & Grant Manual Pro (WhatsApp UPI)
                  </button>
                  <button type="button" className="a-btn" onClick={() => setSection('discounts')}>
                    <Percent size={15} /> Create Promo Coupon Code
                  </button>
                </div>
              </div>
            </div>
          </main>
        )}

        {section === 'orders' && (
          <main className="page-pad">
            <div className="kpi-4">
              <div className="a-card"><div className="kpi-title">Total MRR</div><div className="kpi-number">₹{stats.totalSales.toLocaleString('en-IN')}</div></div>
              <div className="a-card"><div className="kpi-title">Seller Pro (₹249)</div><div className="kpi-number">{users.filter((u) => u.plan === 'Seller Pro').length}</div></div>
              <div className="a-card"><div className="kpi-title">Growth Suite (₹399)</div><div className="kpi-number">{users.filter((u) => u.plan === 'Growth Suite').length}</div></div>
              <div className="a-card"><div className="kpi-title">Free Starter</div><div className="kpi-number">{users.filter((u) => u.plan === 'Starter').length}</div></div>
            </div>

            <div className="a-card" style={{ overflowX: 'auto' }}>
              <h3 style={{ margin: '0 0 12px', fontSize: 15 }}>Paid Plan Orders</h3>
              <table className="admin-table">
                <thead><tr><th>Seller</th><th>Location</th><th>Plan</th><th>Amount</th><th>Date</th><th>Action</th></tr></thead>
                <tbody>
                  {users.filter((u) => u.mrr > 0).map((u) => (
                    <tr key={u.id}>
                      <td><strong>{u.name}</strong><div style={{ fontSize: 12, color: 'var(--a-muted)' }}>{u.email}</div></td>
                      <td>{u.city}, {u.region}</td>
                      <td><span className={`plan-tag ${u.plan === 'Seller Pro' ? 'pro' : 'growth'}`}>{u.plan}</span></td>
                      <td><strong>₹{u.mrr}/mo</strong></td>
                      <td>{u.joined}</td>
                      <td><button type="button" className="a-btn danger" onClick={() => toggleUserPlan(u.id)}>Revoke Pro</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </main>
        )}

        {section === 'users' && (
          <main className="page-pad">
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', gap: 6 }}>
                {(['ALL', 'Starter', 'Seller Pro', 'Growth Suite'] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    className={`a-btn${planFilter === f ? ' accent' : ''}`}
                    onClick={() => setPlanFilter(f)}
                  >
                    {f === 'ALL' ? `All (${users.length})` : f}
                  </button>
                ))}
              </div>
              <input
                className="a-input"
                placeholder="Filter by seller, email, or city…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{ width: 250 }}
              />
            </div>

            <div className="a-card" style={{ overflowX: 'auto' }}>
              <table className="admin-table">
                <thead>
                  <tr><th>Seller</th><th>Location</th><th>Plan</th><th>Labels</th><th>Status</th><th>Actions</th></tr>
                </thead>
                <tbody>
                  {filteredUsers.map((u) => (
                    <tr key={u.id}>
                      <td><strong>{u.name}</strong><div style={{ fontSize: 12, color: 'var(--a-muted)' }}>{u.email}</div></td>
                      <td>{u.city}, {u.region}</td>
                      <td><span className={`plan-tag ${u.plan === 'Seller Pro' ? 'pro' : u.plan === 'Growth Suite' ? 'growth' : 'starter'}`}>{u.plan}</span></td>
                      <td>{u.labelsSorted.toLocaleString('en-IN')}</td>
                      <td style={{ color: u.online ? 'var(--a-green)' : 'var(--a-muted)', fontWeight: 600 }}>{u.online ? '● Online' : 'Offline'}</td>
                      <td>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button type="button" className="a-btn" onClick={() => { setFocusTarget({ lat: u.lat, lng: u.lng }); setSection('live'); }}>Globe</button>
                          <button type="button" className="a-btn" onClick={() => toggleUserPlan(u.id)}>
                            {u.mrr > 0 ? 'Set Free' : 'Grant Pro'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </main>
        )}

        {section === 'reports' && (
          <main className="page-pad">
            <div className="grid-2">
              <div className="a-card">
                <h3 style={{ margin: '0 0 12px', fontSize: 15 }}>Top Seller Cities (India)</h3>
                {stats.locations.map((loc) => (
                  <div key={loc.label} className="loc-row" onClick={() => { setFocusTarget({ lat: loc.lat, lng: loc.lng }); setSection('live'); }}>
                    <div className="loc-name">{loc.label}</div>
                    <div className="loc-bar-wrap">
                      <div className="loc-bar" style={{ width: `${Math.max(12, (loc.count / stats.maxLoc) * 85)}%` }} />
                      <span className="loc-count">{loc.count}</span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="a-card">
                <h3 style={{ margin: '0 0 12px', fontSize: 15 }}>Platform Health & Unit Economics</h3>
                <table className="admin-table">
                  <tbody>
                    <tr><td>Label Sorter Server Cost</td><td><strong>₹0 / month</strong> (100% browser)</td></tr>
                    <tr><td>Profit Analyzer Server Cost</td><td><strong>₹0 / month</strong> (100% browser)</td></tr>
                    <tr><td>Free → Pro Conversion</td><td><strong>{stats.convRate}%</strong></td></tr>
                    <tr><td>Avg Revenue Per Paid Seller</td><td><strong>₹{stats.paidOrders ? Math.round(stats.totalSales / stats.paidOrders) : 0}/mo</strong></td></tr>
                  </tbody>
                </table>
              </div>
            </div>
          </main>
        )}

        {section === 'discounts' && (
          <main className="page-pad">
            <div className="a-card">
              <h3 style={{ margin: '0 0 12px', fontSize: 15 }}>Create Promo Coupon</h3>
              <form onSubmit={addCoupon} style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                <input className="a-input" placeholder="Code (e.g. SELLER50)" value={newCode} onChange={(e) => setNewCode(e.target.value)} />
                <input className="a-input" type="number" min={10} max={350} value={newDiscount} onChange={(e) => setNewDiscount(Number(e.target.value))} style={{ width: 120 }} />
                <button type="submit" className="a-btn accent"><Plus size={14} /> Add Coupon</button>
              </form>
            </div>

            <div className="a-card">
              <table className="admin-table">
                <thead><tr><th>Code</th><th>Discount</th><th>Uses</th><th>Status</th><th>Action</th></tr></thead>
                <tbody>
                  {coupons.map((c) => (
                    <tr key={c.code}>
                      <td><strong>{c.code}</strong></td>
                      <td>₹{c.discountInr} off</td>
                      <td>{c.uses}</td>
                      <td><span className={`plan-tag ${c.active ? 'pro' : 'starter'}`}>{c.active ? 'Active' : 'Paused'}</span></td>
                      <td>
                        <button
                          type="button"
                          className="a-btn"
                          onClick={() => setCoupons((prev) => prev.map((x) => (x.code === c.code ? { ...x, active: !x.active } : x)))}
                        >
                          {c.active ? 'Pause' : 'Activate'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </main>
        )}

        {section === 'settings' && (
          <main className="page-pad">
            <div className="a-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <h3 style={{ margin: 0, fontSize: 15 }}>Admin Security & Connections</h3>
              <p style={{ margin: 0, fontSize: 13.5, color: 'var(--a-muted)' }}>
                Password status:{' '}
                <strong style={{ color: usingDefaultPwd ? '#d97706' : 'var(--a-green)' }}>
                  {usingDefaultPwd ? 'Using default password — set ADMIN_PASSWORD in Vercel Env Vars!' : 'Custom ADMIN_PASSWORD active ✓'}
                </strong>
              </p>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <button type="button" className="a-btn" onClick={() => setDark((d) => !d)}>
                  {dark ? <Sun size={14} /> : <Moon size={14} />} Switch to {dark ? 'Light' : 'Dark'} Theme
                </button>
                <button type="button" className="a-btn" onClick={() => setSoundOn((s) => !s)}>
                  {soundOn ? <Volume2 size={14} /> : <VolumeX size={14} />} Purchase Sound: {soundOn ? 'ON' : 'Muted'}
                </button>
                <button type="button" className="a-btn danger" onClick={handleLock}>
                  <LogOut size={14} /> Lock & Sign Out Admin
                </button>
              </div>
            </div>
          </main>
        )}
      </div>
    </div>
  );
}
