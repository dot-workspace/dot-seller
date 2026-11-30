'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  CreditCard,
  Globe,
  Moon,
  Rocket,
  Search,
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

type AdminTab = 'live' | 'users' | 'plans';

export default function AdminDashboardPage() {
  const [dark, setDark] = useState(false);
  const [soundOn, setSoundOn] = useState(true);
  const [tab, setTab] = useState<AdminTab>('live');
  const [zoom, setZoom] = useState(1);
  const [search, setSearch] = useState('');
  const [users, setUsers] = useState<SellerProfile[]>(INITIAL_USERS);
  const [sessionsCount, setSessionsCount] = useState(18);
  const [viewingPricing, setViewingPricing] = useState(2);
  const [astronautEvent, setAstronautEvent] = useState<AstronautEvent | null>(null);
  const [focusTarget, setFocusTarget] = useState<{ lat: number; lng: number } | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Sync live visitor pings from /api/track (Vercel built-in IP geolocation)
  useEffect(() => {
    let active = true;
    const poll = async () => {
      try {
        const res = await fetch('/api/track', { cache: 'no-store' });
        if (!res.ok) return;
        const data = (await res.json()) as {
          events?: { id: string; city: string; region: string; lat: number; lng: number; type: string; ts: number }[];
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
        // ignore offline polling errors
      }
    };
    poll();
    const t = setInterval(poll, 12000);
    return () => { active = false; clearInterval(t); };
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 4000);
  };

  function simulateVisitor() {
    const loc = INDIAN_CITIES[Math.floor(Math.random() * INDIAN_CITIES.length)];
    const id = `vis-${Date.now()}`;
    const next: SellerProfile = {
      id,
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
    const id = `pro-${Date.now()}`;
    const buyer: SellerProfile = {
      id,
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
    setAstronautEvent({
      id: Date.now(),
      lat: loc.lat,
      lng: loc.lng,
      city: loc.city,
      amount: `₹${mrr}`,
      plan,
    });
    if (soundOn) playPurchaseSound();
    showToast(`🧑‍🚀 New ${plan} Purchase (₹${mrr}) from ${loc.city}, ${loc.region}!`);
  }

  const stats = useMemo(() => {
    const onlineUsers = users.filter((u) => u.online);
    const paidUsers = users.filter((u) => u.mrr > 0);
    const totalSales = paidUsers.reduce((s, u) => s + u.mrr, 0);
    const locMap = new Map<string, { label: string; count: number; lat: number; lng: number }>();
    for (const u of users) {
      const key = `${u.region} · ${u.city}`;
      const cur = locMap.get(key) ?? { label: `India · ${u.region} · ${u.city}`, count: 0, lat: u.lat, lng: u.lng };
      cur.count += 1;
      locMap.set(key, cur);
    }
    const locations = [...locMap.values()].sort((a, b) => b.count - a.count);
    const maxLoc = Math.max(1, locations[0]?.count ?? 1);
    const newCount = users.filter((u) => !u.returning).length;
    const returningCount = users.filter((u) => u.returning).length;
    return {
      visitorsNow: onlineUsers.length,
      totalSales,
      paidOrders: paidUsers.length,
      locations,
      maxLoc,
      newCount,
      returningCount,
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
    if (!q) return users;
    return users.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.city.toLowerCase().includes(q) ||
        u.region.toLowerCase().includes(q) ||
        u.plan.toLowerCase().includes(q),
    );
  }, [users, search]);

  return (
    <div className="admin-root" data-theme={dark ? 'dark' : 'light'}>
      <header className="admin-header">
        <div className="admin-title">
          <Link href="/" className="a-btn" title="Back to Dot Seller">
            <ArrowLeft size={14} />
          </Link>
          <img src="/favicon.svg" alt="" width={22} height={22} />
          <span>Live View</span>
          <span className="live-dot" />
          <span style={{ fontSize: 12, color: 'var(--a-muted)', fontWeight: 500 }}>Just now</span>
        </div>

        <nav className="admin-nav">
          <button type="button" className={tab === 'live' ? 'active' : ''} onClick={() => setTab('live')}>
            <Globe size={14} /> Live View
          </button>
          <button type="button" className={tab === 'users' ? 'active' : ''} onClick={() => setTab('users')}>
            <Users size={14} /> Users ({users.length})
          </button>
          <button type="button" className={tab === 'plans' ? 'active' : ''} onClick={() => setTab('plans')}>
            <CreditCard size={14} /> Plans & Revenue
          </button>
        </nav>

        <div className="admin-controls">
          <div className="a-search">
            <Search size={14} color="var(--a-muted)" />
            <input
              type="text"
              placeholder="Search location or user…"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                const hit = INDIAN_CITIES.find((c) => c.city.toLowerCase().includes(e.target.value.toLowerCase()));
                if (e.target.value.length >= 3 && hit) setFocusTarget({ lat: hit.lat, lng: hit.lng });
              }}
            />
          </div>

          <button type="button" className="a-btn" onClick={simulateVisitor} title="Simulate new live visitor">
            <UserPlus size={14} /> Visitor
          </button>
          <button type="button" className="a-btn accent" onClick={simulatePurchase} title="Test Astronaut + Purchase Sound">
            <Rocket size={14} /> Test Purchase
          </button>
          <button
            type="button"
            className="a-btn"
            onClick={() => setSoundOn((s) => !s)}
            aria-label="Toggle purchase sound"
            title={soundOn ? 'Sound ON' : 'Sound Muted'}
          >
            {soundOn ? <Volume2 size={15} /> : <VolumeX size={15} />}
          </button>
          <button
            type="button"
            className="a-btn"
            onClick={() => setDark((d) => !d)}
            aria-label="Toggle dark/light theme"
            title={dark ? 'Switch to Light theme' : 'Switch to Dark theme'}
          >
            {dark ? <Sun size={15} /> : <Moon size={15} />}
          </button>
        </div>
      </header>

      {tab === 'live' && (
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
                <div className="kpi-title">Plan orders</div>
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
                  title="Click to focus on globe"
                >
                  <div className="loc-name">{loc.label}</div>
                  <div className="loc-bar-wrap">
                    <div
                      className="loc-bar"
                      style={{ width: `${Math.max(12, (loc.count / stats.maxLoc) * 85)}%` }}
                    />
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
                <span className="legend-dot" style={{ background: '#8b5cf6' }} /> Plan Orders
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

      {tab === 'users' && (
        <main className="admin-page-body">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h1 style={{ margin: 0, fontSize: 20 }}>Seller Profiles & Directory</h1>
              <p style={{ margin: '4px 0 0', fontSize: 13, color: 'var(--a-muted)' }}>
                Track all Dot Seller users, locations, active plans, and label sorting usage.
              </p>
            </div>
          </div>

          <div className="a-card" style={{ overflowX: 'auto' }}>
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Seller</th>
                  <th>Location</th>
                  <th>Plan</th>
                  <th>Labels Sorted</th>
                  <th>Status</th>
                  <th>Joined</th>
                  <th>Locate</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((u) => (
                  <tr key={u.id}>
                    <td>
                      <strong>{u.name}</strong>
                      <div style={{ fontSize: 12, color: 'var(--a-muted)' }}>{u.email}</div>
                    </td>
                    <td>{u.city}, {u.region}</td>
                    <td>
                      <span className={`plan-tag ${u.plan === 'Seller Pro' ? 'pro' : u.plan === 'Growth Suite' ? 'growth' : 'starter'}`}>
                        {u.plan}
                      </span>
                    </td>
                    <td>{u.labelsSorted.toLocaleString('en-IN')}</td>
                    <td>
                      <span style={{ color: u.online ? 'var(--a-green)' : 'var(--a-muted)', fontWeight: 600 }}>
                        {u.online ? '● Online' : 'Offline'}
                      </span>
                    </td>
                    <td>{u.joined}</td>
                    <td>
                      <button
                        type="button"
                        className="a-btn"
                        onClick={() => {
                          setFocusTarget({ lat: u.lat, lng: u.lng });
                          setTab('live');
                        }}
                      >
                        View on Globe
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </main>
      )}

      {tab === 'plans' && (
        <main className="admin-page-body">
          <h1 style={{ margin: 0, fontSize: 20 }}>Plans & Revenue Breakdown</h1>
          <div className="kpi-2x2" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))' }}>
            <div className="a-card">
              <div className="kpi-title">Monthly Recurring Revenue (MRR)</div>
              <div className="kpi-number">₹{stats.totalSales.toLocaleString('en-IN')}</div>
            </div>
            <div className="a-card">
              <div className="kpi-title">Starter (Free)</div>
              <div className="kpi-number">{users.filter((u) => u.plan === 'Starter').length}</div>
            </div>
            <div className="a-card">
              <div className="kpi-title">Seller Pro (₹249/mo)</div>
              <div className="kpi-number">{users.filter((u) => u.plan === 'Seller Pro').length}</div>
            </div>
            <div className="a-card">
              <div className="kpi-title">Growth Suite (₹399/mo)</div>
              <div className="kpi-number">{users.filter((u) => u.plan === 'Growth Suite').length}</div>
            </div>
          </div>

          <div className="a-card">
            <h3 style={{ margin: '0 0 12px', fontSize: 15 }}>Paid Plan Subscribers</h3>
            <table className="admin-table">
              <thead>
                <tr><th>Seller</th><th>Location</th><th>Plan</th><th>Amount</th><th>Joined</th></tr>
              </thead>
              <tbody>
                {users.filter((u) => u.mrr > 0).map((u) => (
                  <tr key={u.id}>
                    <td><strong>{u.name}</strong> <span style={{ color: 'var(--a-muted)', fontSize: 12 }}>({u.email})</span></td>
                    <td>{u.city}, {u.region}</td>
                    <td><span className={`plan-tag ${u.plan === 'Seller Pro' ? 'pro' : 'growth'}`}>{u.plan}</span></td>
                    <td><strong>₹{u.mrr}/mo</strong></td>
                    <td>{u.joined}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </main>
      )}
    </div>
  );
}
