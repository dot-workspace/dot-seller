'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

export type ProfitAccess = { pro: boolean; costs: Record<string, number> };
type AccessResult =
  | { status: 'ready'; access: ProfitAccess }
  | { status: 'sign-in' | 'error' };

export function useProfitAccess(accessToken: string | undefined, enabled: boolean) {
  const [result, setResult] = useState<{ token: string; value: AccessResult }>();
  const request = useRef<{ token: string; controller: AbortController; done: Promise<boolean> } | null>(null);
  const access = enabled && result?.token === accessToken ? result?.value : undefined;

  const refresh = useCallback(() => {
    if (!accessToken || !enabled) return Promise.resolve(false);
    if (request.current?.token === accessToken) return request.current.done;

    const controller = new AbortController();
    const done = (async () => {
      let value: AccessResult;
      try {
        const response = await fetch('/api/seller/profit', {
          headers: { Authorization: `Bearer ${accessToken}` },
          cache: 'no-store',
          signal: controller.signal,
        });
        if (response.status === 401) value = { status: 'sign-in' };
        else if (response.ok) value = { status: 'ready', access: await response.json() };
        else value = { status: 'error' };
      } catch {
        value = { status: 'error' };
      } finally {
        if (request.current?.controller === controller) request.current = null;
      }
      if (controller.signal.aborted) return false;
      setResult({ token: accessToken, value });
      return value.status === 'ready' && value.access.pro;
    })();
    request.current = { token: accessToken, controller, done };
    return done;
  }, [accessToken, enabled]);

  useEffect(() => {
    if (!accessToken || !enabled) return;
    void refresh();
    function onFocus() {
      if (document.visibilityState === 'visible') void refresh();
    }
    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onFocus);
    return () => {
      request.current?.controller.abort();
      request.current = null;
      setResult(undefined);
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onFocus);
    };
  }, [accessToken, enabled, refresh]);

  const pro = access?.status === 'ready' && access.access.pro;
  useEffect(() => {
    if (!accessToken || !enabled || access?.status === 'sign-in') return;
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') void refresh();
    }, pro ? 15000 : 3000);
    return () => window.clearInterval(timer);
  }, [accessToken, enabled, access?.status, pro, refresh]);

  return { access, pro, refresh };
}
