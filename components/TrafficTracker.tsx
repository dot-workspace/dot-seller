'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { trackTraffic } from '@/lib/traffic-client';

export default function TrafficTracker() {
  const path = usePathname();
  const previous = useRef<string | null>(null);
  useEffect(() => {
    if (path && path !== previous.current) {
      previous.current = path;
      trackTraffic('page_view', path);
    }
  }, [path]);
  useEffect(() => {
    if (!path) return;
    const timer = window.setInterval(() => trackTraffic('presence', path), 20_000);
    return () => window.clearInterval(timer);
  }, [path]);
  return null;
}
