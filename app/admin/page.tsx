'use client';

import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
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
  Search,
  Settings,
  Sun,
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

interface SellerRow {
  user_id: string;
  email: string;
  city: string | null;
  region: string | null;
  lat: number | null;
  lng: number | null;
  plan: SellerProfile['plan'];
  labels_sorted: number;
  created_at: string;
  last_seen_at: string;
}

function adminHeaders() {
  const token = window.sessionStorage.getItem(TOKEN_KEY);
  return token ? { Authorization: `Bearer ${token}` } : undefined;
}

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
  const [adminUnconfigured, setAdminUnconfigured] = useState(false);
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authBusy, setAuthBusy] = useState(false);

  const [dark, setDark] = useState(false);
  const [soundOn, setSoundOn] = useState(true);
  const [section, setSection] = useState<Section>('live');
  const [zoom, setZoom] = useState(1);
  const [search, setSearch] = useState('');
  const [planFilter, setPlanFilter] = useState<'ALL' | 'Starter' | 'Seller Pro' | 'Growth Suite'>('ALL');
  const [users, setUsers] = useState<SellerProfile[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [newCode, setNewCode] = useState('');
  const [newDiscount, setNewDiscount] = useState(50);
  const [dataError, setDataError] = useState('');
  const [revision, setRevision] = useState(0);
  const latestEvent = useRef<number | null>(null);
  const soundEnabled = useRef(soundOn);
  soundEnabled.current = soundOn;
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
      .then((d: { authenticated?: boolean; configured?: boolean }) => {
        setAdminUnconfigured(d.configured === false);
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

  useEffect(() => {
    if (authState !== 'unlocked') {
      latestEvent.current = null;
      return;
    }
    let active = true;
    let pending = false;
    async function poll() {
      if (pending) return;
      pending = true;
      try {
        const response = await fetch('/api/admin/sellers', { headers: adminHeaders(), cache: 'no-store' });
        if (!active) return;
        if (response.status === 401) {
          setAuthState('locked');
          return;
        }
        if (!response.ok) throw new Error('Seller database unavailable.');
        const data = await response.json() as {
          users: SellerRow[];
          coupons: { code: string; discount_inr: number; active: boolean }[];
          events: { id: number; user_id: string; event_type: string }[];
        };
        if (!active) return;
        const sellers = data.users.map((user) => ({
          id: user.user_id, name: user.email.split('@')[0], email: user.email,
          city: user.city ?? 'Unknown city', region: user.region ?? 'Unknown region',
          lat: user.lat ?? NaN, lng: user.lng ?? NaN, plan: user.plan,
          mrr: user.plan === 'Seller Pro' ? 249 : 0, labelsSorted: user.labels_sorted,
          online: Date.now() - Date.parse(user.last_seen_at) < 30 * 60_000,
          joined: user.created_at.slice(0, 10), returning: user.last_seen_at !== user.created_at,
        }));
        setUsers(sellers);
        setCoupons(data.coupons.map((coupon) => ({
          code: coupon.code, discountInr: coupon.discount_inr, active: coupon.active, uses: 0,
        })));
        setDataError('');
        const previous = latestEvent.current;
        latestEvent.current = data.events[0]?.id ?? previous ?? 0;
        if (previous === null) return;
        const newEvents = data.events.filter((event) => event.id > previous);
        const event = newEvents.find((item) => item.event_type === 'pro_granted') ?? newEvents[0];
        const seller = sellers.find((item) => item.id === event?.user_id);
        if (!seller) return;
        const positioned = Number.isFinite(seller.lat) && Number.isFinite(seller.lng);
        if (positioned) setFocusTarget({ lat: seller.lat, lng: seller.lng });
        if (event.event_type === 'pro_granted') {
          if (positioned) setAstronautEvent({
            id: event.id, lat: seller.lat, lng: seller.lng, city: seller.city,
            amount: 'Pro granted', plan: 'Seller Pro',
          });
          if (soundEnabled.current) playPurchaseSound();
        } else if (soundEnabled.current) playVisitorPing();
      } catch {
        if (active) setDataError('Could not load seller data.');
      } finally {
        pending = false;
      }
    }
    void poll();
    const timer = setInterval(poll, 12000);
    return () => { active = false; clearInterval(timer); };
  }, [authState, revision]);

  async function updateSeller(body: Record<string, unknown>): Promise<boolean> {
    try {
      const response = await fetch('/api/admin/sellers', {
        method: 'POST',
        headers: { ...adminHeaders(), 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (!response.ok) {
        const result = await response.json();
        throw new Error(result.error || 'Update failed.');
      }
      setRevision((current) => current + 1);
      return true;
    } catch (error) {
      setToast(error instanceof Error ? error.message : 'Update failed.');
      return false;
    }
  }

  function toggleUserPlan(userId: string) {
    const user = users.find((item) => item.id === userId);
    if (user) void updateSeller({ action: 'plan', id: userId, grant: user.plan === 'Starter' });
  }

  async function addCoupon(e: FormEvent) {
    e.preventDefault();
    const code = newCode.trim().toUpperCase();
    if (await updateSeller({ action: 'coupon-create', code, discount: newDiscount })) setNewCode('');
  }

  const stats = useMemo(() => {
    const onlineUsers = users.filter((u) => u.online);
    const paidUsers = users.filter((u) => u.mrr > 0);
    const totalPlanValue = paidUsers.reduce((s, u) => s + u.mrr, 0);
    const totalLabels = users.reduce((s, u) => s + u.labelsSorted, 0);
    const locMap = new Map<string, { label: string; count: number; lat: number; lng: number }>();
    for (const u of users) {
      if (!Number.isFinite(u.lat) || !Number.isFinite(u.lng)) continue;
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
      totalPlanValue,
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
        .filter((u) => (u.online || u.mrr > 0) && Number.isFinite(u.lat) && Number.isFinite(u.lng))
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
          {adminUnconfigured && (
            <p style={{ color: '#fde68a', fontSize: 12, marginTop: 14, lineHeight: 1.5 }}>
              Set <code>ADMIN_PASSWORD</code> in the Dot Seller Vercel environment to enable admin login.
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
              const hit = users.find((seller) => Number.isFinite(seller.lat) && Number.isFinite(seller.lng) && seller.city.toLowerCase().includes(e.target.value.toLowerCase()));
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

          {dataError && <p role="alert">{dataError}</p>}
          <div className="topbar-controls">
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
                  <div className="kpi-title">Sellers active in last 30 min</div>
                  <div className="kpi-number">{stats.visitorsNow}</div>
                </div>
                <div className="a-card">
                  <div className="kpi-title">Pro plan value / month</div>
                  <div className="kpi-number">₹{stats.totalPlanValue.toLocaleString('en-IN')}</div>
                </div>
                <div className="a-card">
                  <div className="kpi-title">Active sellers</div>
                  <div className="kpi-number">
                    {stats.visitorsNow}

                  </div>
                </div>
                <div className="a-card">
                  <div className="kpi-title">Pro sellers</div>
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
                    <div className="behavior-val">—</div>
                  </div>
                  <div className="behavior-col">
                    <div className="behavior-label">Pro granted</div>
                    <div className="behavior-val">{stats.paidOrders}</div>
                  </div>
                </div>
              </div>

              <div className="a-card">
                <div className="kpi-title">Sellers by location</div>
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
                  <span className="legend-dot" style={{ background: '#0ea5e9' }} /> Sellers active in last 30 min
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
                <div className="kpi-title">Pro plan value / month</div>
                <div className="kpi-number">₹{stats.totalPlanValue.toLocaleString('en-IN')}</div>
                <div className="kpi-sub">{stats.paidOrders} active Pro grants</div>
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
                <div className="kpi-title">Sellers with Pro</div>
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
              <div className="a-card"><div className="kpi-title">Pro plan value / month</div><div className="kpi-number">₹{stats.totalPlanValue.toLocaleString('en-IN')}</div></div>
              <div className="a-card"><div className="kpi-title">Seller Pro (₹249)</div><div className="kpi-number">{users.filter((u) => u.plan === 'Seller Pro').length}</div></div>
              <div className="a-card"><div className="kpi-title">Growth Suite (₹399)</div><div className="kpi-number">{users.filter((u) => u.plan === 'Growth Suite').length}</div></div>
              <div className="a-card"><div className="kpi-title">Free Starter</div><div className="kpi-number">{users.filter((u) => u.plan === 'Starter').length}</div></div>
            </div>

            <div className="a-card" style={{ overflowX: 'auto' }}>
              <h3 style={{ margin: '0 0 12px', fontSize: 15 }}>Active Pro grants</h3>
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
                    <tr><td>Sellers with Pro</td><td><strong>{stats.convRate}%</strong></td></tr>
                    <tr><td>Average assigned Pro plan value</td><td><strong>₹{stats.paidOrders ? Math.round(stats.totalPlanValue / stats.paidOrders) : 0}/mo</strong></td></tr>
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
                          onClick={() => void updateSeller({ action: 'coupon-toggle', code: c.code, active: !c.active })}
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
                <strong style={{ color: adminUnconfigured ? '#d97706' : 'var(--a-green)' }}>
                  {adminUnconfigured ? 'Admin login is not configured' : 'Custom ADMIN_PASSWORD active ✓'}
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
