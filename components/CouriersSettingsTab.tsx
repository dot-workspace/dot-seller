'use client';

import { FormEvent, useState } from 'react';
import { CheckCircle2, Grid2x2, Plus, ShieldCheck, Trash2, Truck } from 'lucide-react';
import {
  DEFAULT_COURIERS,
  type CustomCourier,
  type PageLayout,
} from '@/lib/label-sorter';

const QUICK_SUGGESTIONS: { name: string; keywords: string[] }[] = [
  { name: 'Ekart', keywords: ['EKART', 'E-KART', 'EKART LOGISTICS'] },
  { name: 'Amazon ATS', keywords: ['ATS', 'AMAZON TRANSPORTATION', 'AMAZON SHIPPING'] },
  { name: 'Shree Maruti', keywords: ['SHREE MARUTI', 'MARUTI COURIER'] },
  { name: 'India Post', keywords: ['INDIA POST', 'SPEED POST'] },
  { name: 'Trackon', keywords: ['TRACKON'] },
  { name: 'Professional Courier', keywords: ['PROFESSIONAL COURIER', 'TPC'] },
];

function SheetDiagram({ layout }: { layout: PageLayout }) {
  const isThermal = layout === 'single';
  const count = layout === 'a4-6up' ? 6 : layout === 'a4-4up' ? 4 : 1;
  const rows = layout === 'a4-6up' ? 3 : layout === 'a4-4up' ? 2 : 1;
  const cols = isThermal ? 1 : 2;
  return (
    <div
      style={{
        width: isThermal ? 84 : 112,
        height: isThermal ? 124 : 158,
        borderRadius: 10,
        border: '1.5px solid var(--line)',
        background: '#ffffff',
        padding: 7,
        display: 'grid',
        gridTemplateColumns: `repeat(${cols}, 1fr)`,
        gridTemplateRows: `repeat(${rows}, 1fr)`,
        gap: 5,
        boxShadow: '0 4px 14px rgba(15, 23, 42, 0.08)',
        flexShrink: 0,
      }}
    >
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          style={{
            borderRadius: 4,
            border: '1px dashed #93c5fd',
            background: '#eff6ff',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            padding: 4,
            color: '#1e40af',
            fontSize: 8.5,
            fontWeight: 700,
          }}
        >
          <span>#{idx + 1}</span>
          <div style={{ height: 3, borderRadius: 2, background: '#93c5fd', width: '78%' }} />
          <div style={{ height: 3, borderRadius: 2, background: '#bfdbfe', width: '55%' }} />
        </div>
      ))}
    </div>
  );
}

export default function CouriersSettingsTab({
  customCouriers,
  onChangeCouriers,
  defaultLayout,
  onChangeDefaultLayout,
  onGoToSorter,
}: {
  customCouriers: CustomCourier[];
  onChangeCouriers: (next: CustomCourier[]) => void;
  defaultLayout: PageLayout;
  onChangeDefaultLayout: (next: PageLayout) => void;
  onGoToSorter: () => void;
}) {
  const [name, setName] = useState('');
  const [keywordsText, setKeywordsText] = useState('');
  const [notice, setNotice] = useState('');

  const existingLower = new Set([
    ...DEFAULT_COURIERS.map((c) => c.toLowerCase()),
    ...customCouriers.map((c) => c.name.toLowerCase()),
  ]);

  function addCourier(partnerName: string, kwList: string[]) {
    const cleanName = partnerName.trim();
    if (!cleanName) return;
    if (existingLower.has(cleanName.toLowerCase())) {
      setNotice(`"${cleanName}" is already in your delivery partners list.`);
      return;
    }
    const keywords = kwList.map((k) => k.trim()).filter(Boolean);
    const next: CustomCourier[] = [
      ...customCouriers,
      {
        id: `cc_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        name: cleanName,
        keywords: keywords.length > 0 ? keywords : [cleanName],
      },
    ];
    onChangeCouriers(next);
    setNotice(`Added "${cleanName}". Now upload a PDF in Label Sorter to auto-sort it!`);
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const kws = keywordsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    addCourier(name, kws);
    setName('');
    setKeywordsText('');
  }

  function removeCourier(id: string) {
    onChangeCouriers(customCouriers.filter((c) => c.id !== id));
    setNotice('');
  }

  return (
    <div className="stack">
      <div className="hero-bar">
        <div>
          <h1>Delivery Partners &amp; Print Settings</h1>
          <p>
            Default couriers stay built-in. Add any extra delivery partners you ship with—Label Sorter will automatically detect and sort them on every PDF upload.
          </p>
        </div>
        <button type="button" className="btn primary" onClick={onGoToSorter}>
          <Truck size={15} /> Go to Label Sorter
        </button>
      </div>

      {/* Add Custom Delivery Partner */}
      <div className="card">
        <h3 style={{ margin: '0 0 6px', fontSize: 15.5 }}>Add Custom Delivery Partner</h3>
        <p style={{ margin: '0 0 14px', fontSize: 13, color: 'var(--muted)' }}>
          Enter the courier name as it appears on your shipping label PDF. You can also add alternate spellings/keywords separated by commas.
        </p>

        <form onSubmit={handleSubmit} className="controls" style={{ marginTop: 0 }}>
          <input
            className="input"
            type="text"
            required
            placeholder="Partner Name (e.g. Ekart)"
            value={name}
            onChange={(e) => setName(e.target.value)}
            style={{ flex: '1 1 200px' }}
          />
          <input
            className="input"
            type="text"
            placeholder="Match Keywords optional (e.g. EKART, E-KART)"
            value={keywordsText}
            onChange={(e) => setKeywordsText(e.target.value)}
            style={{ flex: '2 1 260px' }}
          />
          <button type="submit" className="btn primary">
            <Plus size={15} /> Add Partner
          </button>
        </form>

        <div style={{ marginTop: 14 }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--muted)', marginBottom: 8 }}>
            Quick-add popular Indian couriers:
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {QUICK_SUGGESTIONS.map((s) => {
              const already = existingLower.has(s.name.toLowerCase());
              return (
                <button
                  key={s.name}
                  type="button"
                  className="btn sm"
                  disabled={already}
                  onClick={() => addCourier(s.name, s.keywords)}
                >
                  {already ? <CheckCircle2 size={13} /> : <Plus size={13} />} {s.name}
                </button>
              );
            })}
          </div>
        </div>

        {notice && (
          <div className="notice" style={{ marginTop: 14 }}>
            {notice}
          </div>
        )}
      </div>

      {/* Custom & Default Couriers Lists */}
      <div className="grid-2">
        <div className="card">
          <h3 style={{ margin: '0 0 10px', fontSize: 15 }}>
            Your Custom Delivery Partners ({customCouriers.length})
          </h3>
          {customCouriers.length === 0 ? (
            <p style={{ margin: 0, fontSize: 13, color: 'var(--muted)' }}>
              No custom delivery partners added yet. Add one above or click a quick-add button—it will immediately work in Label Sorter and Unknown Review.
            </p>
          ) : (
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Partner</th>
                    <th>Match Keywords</th>
                    <th className="num">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {customCouriers.map((c) => (
                    <tr key={c.id}>
                      <td><strong>{c.name}</strong></td>
                      <td style={{ fontSize: 12.5, color: 'var(--muted)' }}>
                        {c.keywords.join(', ')}
                      </td>
                      <td className="num">
                        <button
                          type="button"
                          className="icon-btn"
                          style={{ display: 'inline-grid' }}
                          title={`Remove ${c.name}`}
                          onClick={() => removeCourier(c.id)}
                        >
                          <Trash2 size={15} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 10 }}>
            <ShieldCheck size={16} color="var(--accent)" />
            <h3 style={{ margin: 0, fontSize: 15 }}>Built-In Default Partners ({DEFAULT_COURIERS.length})</h3>
          </div>
          <p style={{ margin: '0 0 12px', fontSize: 12.5, color: 'var(--muted)' }}>
            Always active out of the box (with OCR misread fallback like SHADOW FAX / DELHIVRY + Unknown safety bucket).
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {DEFAULT_COURIERS.map((c) => (
              <span key={c} className="pill neutral" style={{ padding: '5px 11px', fontSize: 12.5 }}>
                {c}
              </span>
            ))}
            <span className="pill warn" style={{ padding: '5px 11px', fontSize: 12.5 }}>
              Unknown (Fallback)
            </span>
          </div>
        </div>
      </div>

      {/* Default Print Layout & Visual Preview (1-up vs 4-up vs 6-up) */}
      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
          <Grid2x2 size={17} color="var(--accent)" />
          <h3 style={{ margin: 0, fontSize: 15.5 }}>Default Print Layout &amp; A4 Sheet Preview</h3>
        </div>
        <p style={{ margin: '0 0 14px', fontSize: 13, color: 'var(--muted)' }}>
          Compare how labels fit on Thermal 4×6 vs 4-per-A4 vs 6-per-A4. Select your default layout for Label Sorter:
        </p>

        <div className="pricing-grid" style={{ marginTop: 0 }}>
          {(
            [
              {
                id: 'single' as PageLayout,
                title: '1 Label / Page',
                badge: 'Thermal 4×6',
                desc: 'Best for dedicated 4×6 thermal label printers. Auto-crops blank margins.',
              },
              {
                id: 'a4-4up' as PageLayout,
                title: '4 Labels / A4 (2×2)',
                badge: 'Saves 75% Paper',
                desc: 'Standard A4 sheet with 4 large readable labels + dashed cut guides.',
              },
              {
                id: 'a4-6up' as PageLayout,
                title: '6 Labels / A4 (2×3)',
                badge: 'Saves 83% Paper',
                desc: 'Packs 6 labels cleanly on one A4 page—removes wasted bottom whitespace.',
              },
            ] as const
          ).map((opt) => {
            const active = defaultLayout === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChangeDefaultLayout(opt.id)}
                className={`plan${active ? ' featured' : ''}`}
                style={{
                  textAlign: 'left',
                  cursor: 'pointer',
                  padding: 16,
                  color: 'inherit',
                  font: 'inherit',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                  <strong>{opt.title}</strong>
                  <span className={`pill ${active ? 'good' : 'neutral'}`}>
                    {active ? 'Default' : opt.badge}
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginTop: 6 }}>
                  <SheetDiagram layout={opt.id} />
                  <span style={{ fontSize: 12.5, color: 'var(--muted)', lineHeight: 1.45 }}>
                    {opt.desc}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
