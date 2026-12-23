'use client';

import { createDotIdClient } from '@dot-workspace/dot-id';
import { trafficActions, trafficPages } from './traffic';

type Page = keyof typeof trafficPages;
type Action = keyof typeof trafficActions;
const storageKey = 'dot_seller:traffic:v1';
const sessionTimeout = 30 * 60 * 1000;
let state: { visitor: string; session: string; lastSeen: number } | undefined;

function analyticsAllowed() {
  return navigator.doNotTrack !== '1' &&
    !(navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl;
}

function readTrafficState() {
  try {
    const saved = localStorage.getItem(storageKey);
    if (saved) state = JSON.parse(saved);
  } catch { /* The in-memory session still works. */ }
  return state;
}

export function trafficVisitorId() {
  return analyticsAllowed() ? readTrafficState()?.visitor : undefined;
}

export function trackTraffic(kind: 'page_view' | Action, path = window.location.pathname) {
  if (!Object.hasOwn(trafficPages, path) || !analyticsAllowed()) return;
  try {
    const now = Date.now();
    state = readTrafficState();
    const fresh = !state?.visitor || !state?.session || now - state.lastSeen >= sessionTimeout;
    state = {
      visitor: state?.visitor ?? crypto.randomUUID(),
      session: fresh ? crypto.randomUUID() : state!.session,
      lastSeen: now,
    };
    try { localStorage.setItem(storageKey, JSON.stringify(state)); } catch { /* Storage can be disabled. */ }
    const url = new URL(window.location.href);
    let referrer = '';
    try {
      const origin = new URL(document.referrer);
      if (origin.origin !== url.origin) referrer = origin.hostname;
    } catch { /* Direct navigation. */ }
    let signedIn = false;
    try { signedIn = Boolean(createDotIdClient({ appId: 'dot-seller' }).getSession()); } catch { /* Guest. */ }
    void fetch('/api/traffic', {
      method: 'POST', keepalive: true, credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: crypto.randomUUID(), visitor: state.visitor, session: state.session,
        kind, path: path as Page, signedIn,
        referrer, source: url.searchParams.get('utm_source')?.slice(0, 64),
      }),
    }).catch(() => {});
  } catch { /* Analytics must never interrupt a seller tool. */ }
}
