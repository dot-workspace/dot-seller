'use client';

import { useEffect, useRef } from 'react';

export interface GlobePin {
  id: string;
  city: string;
  region: string;
  lat: number;
  lng: number;
  type: 'visitor' | 'purchase';
  label?: string;
  createdAt: number;
}

export interface AstronautEvent {
  id: number;
  lat: number;
  lng: number;
  city: string;
  amount: string;
  plan: string;
}

// Compact polygon land-mask for realistic dotted continents (focusing crisp detail on India & Asia)
function isLand(lat: number, lng: number): boolean {
  // India & South Asia (detailed silhouette)
  if (lat >= 8 && lat <= 35 && lng >= 68 && lng <= 97) {
    if (lat < 22) {
      const halfW = ((lat - 7.5) / 14.5) * 9.5;
      if (Math.abs(lng - 78.2) <= halfW) return true;
    } else if (lat <= 30 && lng >= 69 && lng <= 89) {
      return true;
    } else if (lat > 30 && lat <= 35 && lng >= 73 && lng <= 80) {
      return true;
    } else if (lat >= 22 && lat <= 28.5 && lng >= 89 && lng <= 97) {
      return true;
    }
  }
  // Sri Lanka
  if (lat >= 6 && lat <= 9.8 && lng >= 79.5 && lng <= 82) return true;
  // Middle East & Arabian Peninsula
  if (lat >= 13 && lat <= 34 && lng >= 35 && lng <= 60) {
    if (!(lat < 24 && lng > 55)) return true;
  }
  // Central & East Asia / China / Russia
  if (lat >= 20 && lat <= 70 && lng >= 55 && lng <= 142) {
    if (lat > 35 || lng > 96) return true;
  }
  // Southeast Asia & Indonesia
  if (lat >= 8 && lat <= 22 && lng >= 97 && lng <= 109) return true;
  if (lat >= -8 && lat <= 4 && lng >= 96 && lng <= 122) return true;
  // Australia
  if (lat >= -37 && lat <= -12 && lng >= 114 && lng <= 153) return true;
  // Europe
  if (lat >= 36 && lat <= 68 && lng >= -10 && lng <= 45) return true;
  // Africa
  if (lat >= -34 && lat <= 35 && lng >= -17 && lng <= 50) {
    if (lat > 5 && lng >= -16 && lng <= 48) return true;
    if (lat <= 5 && lng >= 10 && lng <= 42) return true;
  }
  // North America
  if (lat >= 15 && lat <= 68 && lng >= -135 && lng <= -58) {
    if (lat > 30 || (lng >= -112 && lng <= -82)) return true;
  }
  // South America
  if (lat >= -52 && lat <= 12 && lng >= -80 && lng <= -35) {
    if (lat > -22 || (lng >= -74 && lng <= -54)) return true;
  }
  return false;
}

// Precompute Fibonacci-sphere land dots once for buttery 60fps performance
interface SphereDot {
  x: number;
  y: number;
  z: number;
  land: boolean;
}

const SPHERE_DOTS: SphereDot[] = (() => {
  const dots: SphereDot[] = [];
  const N = 4200;
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < N; i++) {
    const y = 1 - (i / (N - 1)) * 2;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = golden * i;
    const x = Math.cos(theta) * r;
    const z = Math.sin(theta) * r;
    const lat = Math.asin(y) * (180 / Math.PI);
    const lng = Math.atan2(x, z) * (180 / Math.PI);
    dots.push({ x, y, z, land: isLand(lat, lng) });
  }
  return dots;
})();

function latLngToVec(lat: number, lng: number) {
  const phi = (lat * Math.PI) / 180;
  const lam = (lng * Math.PI) / 180;
  return {
    x: Math.cos(phi) * Math.sin(lam),
    y: Math.sin(phi),
    z: Math.cos(phi) * Math.cos(lam),
  };
}

export default function LiveGlobe({
  pins,
  dark,
  zoom,
  astronautEvent,
  focusTarget,
}: {
  pins: GlobePin[];
  dark: boolean;
  zoom: number;
  astronautEvent: AstronautEvent | null;
  focusTarget: { lat: number; lng: number } | null;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  // Start centered on India (lat ~22°N, lng ~79°E)
  const rotRef = useRef({ lon: (-79 * Math.PI) / 180, lat: (20 * Math.PI) / 180 });
  const targetRotRef = useRef<{ lon: number; lat: number } | null>(null);
  const dragRef = useRef<{ active: boolean; x: number; y: number }>({ active: false, x: 0, y: 0 });
  const astroAnimRef = useRef<{
    id: number;
    startTime: number;
    lat: number;
    lng: number;
    city: string;
    amount: string;
    plan: string;
  } | null>(null);

  useEffect(() => {
    if (focusTarget) {
      targetRotRef.current = {
        lon: (-focusTarget.lng * Math.PI) / 180,
        lat: (focusTarget.lat * Math.PI) / 180,
      };
    }
  }, [focusTarget]);

  useEffect(() => {
    if (astronautEvent) {
      astroAnimRef.current = {
        ...astronautEvent,
        startTime: performance.now(),
      };
      targetRotRef.current = {
        lon: (-astronautEvent.lng * Math.PI) / 180,
        lat: (astronautEvent.lat * Math.PI) / 180,
      };
    }
  }, [astronautEvent]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;

    function project(vx: number, vy: number, vz: number, lon: number, lat: number, cx: number, cy: number, R: number) {
      // Rotate around Y (longitude)
      const cosLon = Math.cos(lon);
      const sinLon = Math.sin(lon);
      const x1 = vx * cosLon + vz * sinLon;
      const z1 = -vx * sinLon + vz * cosLon;
      // Rotate around X (latitude)
      const cosLat = Math.cos(lat);
      const sinLat = Math.sin(lat);
      const y2 = vy * cosLat - z1 * sinLat;
      const z2 = vy * sinLat + z1 * cosLat;
      return { sx: cx + x1 * R, sy: cy - y2 * R, z: z2 };
    }

    function drawAstronaut(c: CanvasRenderingContext2D, x: number, y: number, angle: number, scale: number) {
      c.save();
      c.translate(x, y);
      c.rotate(angle);
      c.scale(scale, scale);

      // Jetpack flame
      c.beginPath();
      c.moveTo(-14, 4);
      c.lineTo(-26 - Math.random() * 6, 8);
      c.lineTo(-14, 12);
      c.closePath();
      c.fillStyle = '#f97316';
      c.fill();

      // Backpack
      c.fillStyle = '#94a3b8';
      c.fillRect(-15, -5, 7, 16);

      // Suit body
      c.fillStyle = '#ffffff';
      c.strokeStyle = '#334155';
      c.lineWidth = 1.6;
      c.beginPath();
      c.roundRect(-8, -6, 16, 18, 5);
      c.fill();
      c.stroke();

      // Helmet
      c.beginPath();
      c.arc(0, -13, 9.5, 0, Math.PI * 2);
      c.fillStyle = '#ffffff';
      c.fill();
      c.stroke();

      // Golden/cyan visor
      c.beginPath();
      c.arc(2.2, -13, 6.2, -Math.PI * 0.65, Math.PI * 0.65);
      c.fillStyle = '#38bdf8';
      c.fill();

      // Visor shine
      c.beginPath();
      c.arc(4, -15, 1.8, 0, Math.PI * 2);
      c.fillStyle = 'rgba(255,255,255,0.85)';
      c.fill();

      // Arms
      c.strokeStyle = '#e2e8f0';
      c.lineWidth = 4;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(8, -2);
      c.lineTo(15, -7);
      c.stroke();

      c.restore();
    }

    const render = (now: number) => {
      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      if (canvas.width !== Math.round(rect.width * dpr) || canvas.height !== Math.round(rect.height * dpr)) {
        canvas.width = Math.round(rect.width * dpr);
        canvas.height = Math.round(rect.height * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const W = rect.width;
      const H = rect.height;
      ctx.clearRect(0, 0, W, H);

      // Smoothly ease toward focus target or gently auto-spin
      if (targetRotRef.current && !dragRef.current.active) {
        rotRef.current.lon += (targetRotRef.current.lon - rotRef.current.lon) * 0.08;
        rotRef.current.lat += (targetRotRef.current.lat - rotRef.current.lat) * 0.08;
        if (
          Math.abs(targetRotRef.current.lon - rotRef.current.lon) < 0.002 &&
          Math.abs(targetRotRef.current.lat - rotRef.current.lat) < 0.002
        ) {
          targetRotRef.current = null;
        }
      } else if (!dragRef.current.active) {
        rotRef.current.lon -= 0.00055; // subtle living rotation
      }

      const cx = W * 0.5;
      const cy = H * 0.5;
      const R = Math.min(W, H) * 0.42 * zoom;

      // Soft Shopify-style ambient halo behind globe
      const halo = ctx.createRadialGradient(cx, cy, R * 0.72, cx, cy, R * 1.18);
      if (dark) {
        halo.addColorStop(0, 'rgba(56, 189, 248, 0.22)');
        halo.addColorStop(0.6, 'rgba(99, 102, 241, 0.12)');
        halo.addColorStop(1, 'rgba(9, 13, 22, 0)');
      } else {
        halo.addColorStop(0, 'rgba(186, 230, 253, 0.65)');
        halo.addColorStop(0.55, 'rgba(167, 243, 208, 0.28)');
        halo.addColorStop(1, 'rgba(255, 255, 255, 0)');
      }
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, R * 1.18, 0, Math.PI * 2);
      ctx.fill();

      // Base sphere fill
      const sphereGrad = ctx.createRadialGradient(cx - R * 0.28, cy - R * 0.28, R * 0.1, cx, cy, R);
      if (dark) {
        sphereGrad.addColorStop(0, '#132038');
        sphereGrad.addColorStop(0.7, '#0d172a');
        sphereGrad.addColorStop(1, '#0a1020');
      } else {
        sphereGrad.addColorStop(0, '#f4fbff');
        sphereGrad.addColorStop(0.7, '#dff1ff');
        sphereGrad.addColorStop(1, '#cde7fe');
      }
      ctx.fillStyle = sphereGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.fill();

      // Dotted continents (Shopify hex/dot matrix look)
      const { lon, lat } = rotRef.current;
      const dotR = Math.max(1.3, R * 0.0082);
      for (let i = 0; i < SPHERE_DOTS.length; i++) {
        const d = SPHERE_DOTS[i];
        if (!d.land) continue;
        const p = project(d.x, d.y, d.z, lon, lat, cx, cy, R);
        if (p.z < -0.05) continue;
        const alpha = Math.min(1, Math.max(0.18, (p.z + 0.15) * 0.95));
        ctx.fillStyle = dark
          ? `rgba(45, 212, 191, ${alpha * 0.85})`
          : `rgba(45, 188, 196, ${alpha * 0.88})`;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, dotR * (0.75 + 0.35 * p.z), 0, Math.PI * 2);
        ctx.fill();
      }

      // Draw live visitor & purchase pins
      for (const pin of pins) {
        const v = latLngToVec(pin.lat, pin.lng);
        const p = project(v.x, v.y, v.z, lon, lat, cx, cy, R);
        if (p.z < 0.02) continue;

        const pulse = ((now * 0.0018 + pin.lat) % 1);
        const isPurchase = pin.type === 'purchase';
        const baseColor = isPurchase ? '139, 92, 246' : '14, 165, 233';

        // Expanding pulse ring
        ctx.strokeStyle = `rgba(${baseColor}, ${(1 - pulse) * 0.65})`;
        ctx.lineWidth = isPurchase ? 2 : 1.5;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, 4 + pulse * (isPurchase ? 20 : 13), 0, Math.PI * 2);
        ctx.stroke();

        // Pin marker
        ctx.fillStyle = isPurchase ? '#8b5cf6' : '#0ea5e9';
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, isPurchase ? 5 : 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }

      // Astronaut flight + impact bounce on purchase!
      const astro = astroAnimRef.current;
      if (astro) {
        const elapsed = (now - astro.startTime) / 1000; // seconds
        const v = latLngToVec(astro.lat, astro.lng);
        const target = project(v.x, v.y, v.z, lon, lat, cx, cy, R);

        if (elapsed < 3.6) {
          const startX = W * 0.08;
          const startY = H * 0.14;
          if (elapsed < 0.85) {
            // Phase 1: Flying in fast toward the city pin!
            const t = elapsed / 0.85;
            const ease = 1 - Math.pow(1 - t, 3);
            const ax = startX + (target.sx - startX) * ease;
            const ay = startY + (target.sy - startY) * ease - Math.sin(t * Math.PI) * 55;
            const angle = Math.atan2(target.sy - ay, target.sx - ax);
            drawAstronaut(ctx, ax, ay, angle * 0.4, 1.15);
          } else if (elapsed < 2.2) {
            // Phase 2: Impact shockwave + playful astronaut bounce off the globe!
            const t = (elapsed - 0.85) / 1.35;
            // Double golden/purple shockwave ring on impact
            ctx.strokeStyle = `rgba(168, 85, 247, ${Math.max(0, 1 - t) * 0.9})`;
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(target.sx, target.sy, 8 + t * 64, 0, Math.PI * 2);
            ctx.stroke();

            ctx.strokeStyle = `rgba(250, 204, 21, ${Math.max(0, 1 - t * 1.3) * 0.95})`;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(target.sx, target.sy, 4 + t * 40, 0, Math.PI * 2);
            ctx.stroke();

            // Astronaut bounces up & spins happily!
            const bx = target.sx + t * 54;
            const by = target.sy - Math.sin(t * Math.PI) * 58 - t * 18;
            drawAstronaut(ctx, bx, by, t * Math.PI * 1.4, 1.15 * (1 - t * 0.2));

            // Impact badge right over the city
            ctx.save();
            ctx.font = '600 12px system-ui, sans-serif';
            const badge = `🎉 ${astro.plan} ${astro.amount} · ${astro.city}`;
            const tw = ctx.measureText(badge).width + 20;
            const bxBox = Math.min(W - tw - 12, Math.max(12, target.sx - tw / 2));
            const byBox = Math.max(16, target.sy - 46 - t * 12);
            ctx.fillStyle = dark ? 'rgba(15, 23, 42, 0.92)' : 'rgba(17, 24, 39, 0.92)';
            ctx.beginPath();
            ctx.roundRect(bxBox, byBox, tw, 28, 999);
            ctx.fill();
            ctx.fillStyle = '#ffffff';
            ctx.fillText(badge, bxBox + 10, byBox + 18);
            ctx.restore();
          } else {
            // Phase 3: Fading residual celebratory glow on the pin
            const t = (elapsed - 2.2) / 1.4;
            ctx.strokeStyle = `rgba(139, 92, 246, ${(1 - t) * 0.6})`;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(target.sx, target.sy, 10 + t * 28, 0, Math.PI * 2);
            ctx.stroke();
          }
        } else {
          astroAnimRef.current = null;
        }
      }

      raf = requestAnimationFrame(render);
    };

    raf = requestAnimationFrame(render);
    return () => cancelAnimationFrame(raf);
  }, [pins, dark, zoom]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: '100%', height: '100%', display: 'block', cursor: 'grab' }}
      onPointerDown={(e) => {
        dragRef.current = { active: true, x: e.clientX, y: e.clientY };
        targetRotRef.current = null;
        (e.target as HTMLElement).setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        if (!dragRef.current.active) return;
        const dx = e.clientX - dragRef.current.x;
        const dy = e.clientY - dragRef.current.y;
        dragRef.current = { active: true, x: e.clientX, y: e.clientY };
        rotRef.current.lon += dx * 0.006;
        rotRef.current.lat = Math.max(-1.2, Math.min(1.2, rotRef.current.lat + dy * 0.006));
      }}
      onPointerUp={() => { dragRef.current.active = false; }}
      onPointerCancel={() => { dragRef.current.active = false; }}
    />
  );
}
