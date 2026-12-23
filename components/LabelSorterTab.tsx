'use client';

import { trackTraffic } from '@/lib/traffic-client';
import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Archive,
  CheckCircle2,
  Clock,
  Download,
  Eye,
  FileText,
  Grid2x2,
  Plus,
  Scissors,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  buildCourierZip,
  buildSortedPdf,
  detectSuggestedCouriersFromUnknown,
  getAllCourierOptions,
  parseLabelPdfs,
  picklistToCsv,
  reclassifyUnknownLabels,
  renderPreviewSheetDataUrl,
  saveCustomCouriers,
  summarizeLabels,
  type CustomCourier,
  type LabelSummary,
  type PageLayout,
  type SortMode,
} from '@/lib/label-sorter';
import { consumePendingSortFile } from '@/lib/pending-pdf-handoff';

interface BatchHistoryItem {
  id: string;
  at: string;
  files: number;
  inputPages: number;
  assignedLabels: number;
  unknownLabels: number;
  couriers: string;
}

const HISTORY_KEY = 'dot_seller:batch_history:v1';

function loadBatchHistory(): BatchHistoryItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as BatchHistoryItem[]) : [];
  } catch {
    return [];
  }
}

function saveBatchHistory(items: BatchHistoryItem[]) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(HISTORY_KEY, JSON.stringify(items.slice(0, 12)));
  } catch {
    // ignore storage quota errors
  }
}

function triggerDownload(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function LabelSorterTab({
  customCouriers,
  defaultLayout,
  onOpenCouriers,
  onAddCustomCouriers,
  onContextChange,
  onLabelsSorted,
}: {
  customCouriers: CustomCourier[];
  defaultLayout: PageLayout;
  onOpenCouriers?: () => void;
  onAddCustomCouriers?: (added: CustomCourier[]) => void;
  onContextChange?: (summaryText: string) => void;
  onLabelsSorted: (count: number) => Promise<void>;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [drag, setDrag] = useState(false);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState('');
  const [error, setError] = useState('');
  const [sortMode, setSortMode] = useState<SortMode>('courier-sku');
  const [thermalCrop, setThermalCrop] = useState(true);
  const [layout, setLayout] = useState<PageLayout>(defaultLayout);
  const [summary, setSummary] = useState<LabelSummary | null>(null);
  const [buffers, setBuffers] = useState<ArrayBuffer[]>([]);
  const [flaggedKeys, setFlaggedKeys] = useState<string[]>([]);
  const [history, setHistory] = useState<BatchHistoryItem[]>([]);
  const [showPreview, setShowPreview] = useState(false);
  const [previewUrl, setPreviewUrl] = useState('');
  const [previewBusy, setPreviewBusy] = useState(false);
  const [inlinePartnerName, setInlinePartnerName] = useState('');
  const [inlineBannerNote, setInlineBannerNote] = useState('');
  const [localAddedCouriers, setLocalAddedCouriers] = useState<CustomCourier[]>([]);

  const effectiveCouriers = useMemo(() => {
    const map = new Map<string, CustomCourier>();
    for (const c of customCouriers) map.set(c.name.toLowerCase(), c);
    for (const c of localAddedCouriers) map.set(c.name.toLowerCase(), c);
    return [...map.values()];
  }, [customCouriers, localAddedCouriers]);

  const courierOptions = useMemo(() => getAllCourierOptions(effectiveCouriers), [effectiveCouriers]);
  const suggestedUnknownCouriers = useMemo(
    () => (summary ? detectSuggestedCouriersFromUnknown(summary.labels, effectiveCouriers) : []),
    [summary, effectiveCouriers],
  );

  useEffect(() => {
    setLayout(defaultLayout);
  }, [defaultLayout]);

  useEffect(() => {
    setHistory(loadBatchHistory());
    const handedOff = consumePendingSortFile();
    if (handedOff) {
      void handleFiles([handedOff]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Live-render actual Page 1 preview whenever preview is open and layout/crop/sort/labels change
  useEffect(() => {
    if (!showPreview || !summary || !buffers.length) {
      setPreviewUrl('');
      return;
    }
    let cancelled = false;
    setPreviewBusy(true);
    renderPreviewSheetDataUrl(buffers, summary.labels, sortMode, thermalCrop, layout)
      .then((url) => {
        if (!cancelled) setPreviewUrl(url);
      })
      .catch(() => {
        if (!cancelled) setPreviewUrl('');
      })
      .finally(() => {
        if (!cancelled) setPreviewBusy(false);
      });
    return () => {
      cancelled = true;
    };
  }, [showPreview, summary, buffers, sortMode, thermalCrop, layout]);

  function updateAiContext(next: LabelSummary) {
    const courierText = next.byCourier.map((c) => `${c.courier}: ${c.count}`).join(', ');
    const topSkus = next.bySku
      .slice(0, 5)
      .map((s) => `${s.sku} (${s.qty})`)
      .join(', ');
    onContextChange?.(
      `Tab: Label Sorter | Input Pages: ${next.inputPages} | Assigned: ${next.assignedLabels} | Unknown: ${next.unknownLabels} | Total Qty: ${next.totalQty} | Couriers: ${courierText} | Top SKUs: ${topSkus}`,
    );
  }

  async function handleFiles(fileList: FileList | File[] | null) {
    if (!fileList?.length) return;
    const pdfs = Array.from(fileList).filter((f) => f.name.toLowerCase().endsWith('.pdf'));
    if (!pdfs.length) {
      setError('Please upload one or more Meesho shipping label PDF files.');
      return;
    }
    setError('');
    setBusy(true);
    setProgress('Reading shipping labels in your browser…');
    try {
      const res = await parseLabelPdfs(
        pdfs,
        (done, total) => setProgress(`Scanning label ${done} of ${total}…`),
        effectiveCouriers,
      );
      setInlineBannerNote('');
      setBuffers(res.buffers);
      setSummary(res.summary);
      setFlaggedKeys(
        res.summary.labels
          .filter((l) => l.courier === 'Unknown')
          .map((l) => `${l.fileIndex}:${l.pageIndex}`),
      );
      updateAiContext(res.summary);

      const entry: BatchHistoryItem = {
        id: `batch_${Date.now()}`,
        at: new Date().toLocaleString('en-IN', {
          day: 'numeric',
          month: 'short',
          hour: '2-digit',
          minute: '2-digit',
        }),
        files: pdfs.length,
        inputPages: res.summary.inputPages,
        assignedLabels: res.summary.assignedLabels,
        unknownLabels: res.summary.unknownLabels,
        couriers: res.summary.byCourier.map((c) => `${c.courier} (${c.count})`).join(' · '),
      };
      setHistory((prev) => {
        const next = [entry, ...prev].slice(0, 12);
        saveBatchHistory(next);
        return next;
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to parse PDF files.');
    } finally {
      setBusy(false);
      setProgress('');
      if (inputRef.current) inputRef.current.value = '';
    }
  }

  function reassignLabelCourier(fileIndex: number, pageIndex: number, nextCourier: string) {
    if (!summary) return;
    const updatedLabels = summary.labels.map((l) =>
      l.fileIndex === fileIndex && l.pageIndex === pageIndex ? { ...l, courier: nextCourier } : l,
    );
    const nextSummary = summarizeLabels(updatedLabels, summary.inputPages);
    setSummary(nextSummary);
    updateAiContext(nextSummary);
  }

  function addPartnersInline(partners: { name: string; keywords?: string[] }[]) {
    const existingLower = new Set(courierOptions.map((c) => c.toLowerCase()));
    const fresh: CustomCourier[] = [];
    for (const p of partners) {
      const cleanName = p.name.trim();
      if (!cleanName || existingLower.has(cleanName.toLowerCase())) continue;
      existingLower.add(cleanName.toLowerCase());
      const kws = (p.keywords && p.keywords.length > 0 ? p.keywords : [cleanName])
        .map((k) => k.trim())
        .filter(Boolean);
      fresh.push({
        id: `cc_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        name: cleanName,
        keywords: kws.length ? kws : [cleanName],
      });
    }
    if (!fresh.length) {
      setInlineBannerNote('That delivery partner is already in your list.');
      return;
    }

    const mergedCouriers = [...effectiveCouriers, ...fresh];
    if (onAddCustomCouriers) {
      onAddCustomCouriers(fresh);
    } else {
      setLocalAddedCouriers((prev) => [...prev, ...fresh]);
      saveCustomCouriers(mergedCouriers);
    }

    if (summary) {
      const beforeUnknown = summary.unknownLabels;
      const reclassified = reclassifyUnknownLabels(summary.labels, mergedCouriers);
      const nextSummary = summarizeLabels(reclassified, summary.inputPages);
      setSummary(nextSummary);
      updateAiContext(nextSummary);
      const moved = beforeUnknown - nextSummary.unknownLabels;
      const names = fresh.map((f) => f.name).join(', ');
      setInlineBannerNote(
        moved > 0
          ? `Added ${names} to your delivery partners and re-sorted ${moved} label${moved > 1 ? 's' : ''} out of Unknown!`
          : `Added ${names} to your delivery partners! You can now assign it in the dropdown below or use it on future uploads.`,
      );
    }
  }

  function handleInlinePartnerSubmit(e: FormEvent) {
    e.preventDefault();
    const clean = inlinePartnerName.trim();
    if (!clean) return;
    addPartnersInline([{ name: clean, keywords: [clean] }]);
    setInlinePartnerName('');
  }

  const reviewLabels = useMemo(() => {
    if (!summary || flaggedKeys.length === 0) return [];
    const set = new Set(flaggedKeys);
    return summary.labels.filter((l) => set.has(`${l.fileIndex}:${l.pageIndex}`));
  }, [summary, flaggedKeys]);

  async function downloadSortedPdf() {
    if (!summary || !buffers.length) return;
    setBusy(true);
    setProgress(layout === 'a4-4up' ? 'Building 4-per-A4 sheet PDF…' : 'Building sorted PDF…');
    try {
      const bytes = await buildSortedPdf(buffers, summary.labels, sortMode, thermalCrop, layout);
      const copy = new Uint8Array(bytes.length);
      copy.set(bytes);
      const stamp = new Date().toISOString().slice(0, 10);
      const layoutTag = layout === 'a4-6up' ? '-A4-6up' : layout === 'a4-4up' ? '-A4-4up' : '';
      triggerDownload(
        new Blob([copy], { type: 'application/pdf' }),
        `dot-seller-labels-${sortMode}${layoutTag}-${stamp}.pdf`,
      );
      trackTraffic(thermalCrop ? 'crop_pdf' : 'sort_pdf');
      void onLabelsSorted(summary.totalLabels).catch(() => {
        setError('PDF downloaded. Seller activity could not be saved.');
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not build sorted PDF.');
    } finally {
      setBusy(false);
      setProgress('');
      if (inputRef.current) inputRef.current.value = '';
    }
  }

  async function downloadCourierZip() {
    if (!summary || !buffers.length) return;
    setBusy(true);
    setProgress('Creating separate PDF per courier (ZIP)…');
    try {
      const zipBlob = await buildCourierZip(buffers, summary, sortMode, thermalCrop, layout);
      const stamp = new Date().toISOString().slice(0, 10);
      const layoutTag = layout === 'a4-6up' ? '-A4-6up' : layout === 'a4-4up' ? '-A4-4up' : '';
      triggerDownload(zipBlob, `dot-seller-by-courier${layoutTag}-${stamp}.zip`);
      trackTraffic('courier_zip');
      if (thermalCrop) trackTraffic('crop_pdf');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not build courier ZIP.');
    } finally {
      setBusy(false);
      setProgress('');
    }
  }

  function downloadPicklist() {
    if (!summary) return;
    const csv = picklistToCsv(summary, sortMode);
    const stamp = new Date().toISOString().slice(0, 10);
    trackTraffic('picklist');
    triggerDownload(new Blob([csv], { type: 'text/csv;charset=utf-8' }), `dot-seller-picklist-awb-${stamp}.csv`);
  }

  function clearHistory() {
    setHistory([]);
    saveBatchHistory([]);
  }

  const allAccounted = summary ? summary.inputPages === summary.totalLabels : false;

  return (
    <div className="stack">
      {onOpenCouriers && (
        <div className="hero-bar">
          <div>
            <h1>Meesho Label Sorter &amp; SKU Picklist</h1>
            <p>Sort labels by courier &amp; SKU, verify 100% page reconciliation, preview 4-per-A4 or 6-per-A4 sheets, and export a single PDF or courier ZIP.</p>
          </div>
          <button type="button" className="btn sm" onClick={onOpenCouriers}>
            <SlidersHorizontal size={14} /> Delivery Partners ({customCouriers.length > 0 ? `+${customCouriers.length} Custom` : 'Default'})
          </button>
        </div>
      )}

      <div className="card">
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,application/pdf"
          multiple
          hidden
          onChange={(e) => { void handleFiles(e.target.files); }}
        />
        <button
          type="button"
          className={`dropzone${drag ? ' drag' : ''}`}
          aria-disabled={busy}
          onClick={() => { if (!busy) inputRef.current?.click(); }}
          onDragOver={(e) => { e.preventDefault(); if (!busy) setDrag(true); }}
          onDragLeave={() => setDrag(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDrag(false);
            if (!busy) void handleFiles(e.dataTransfer.files);
          }}
        >
          <Upload size={26} color="var(--accent)" aria-hidden="true" />
          <strong>Drop Meesho shipping label PDFs here or browse files</strong>
          <span>Multiple PDFs supported. Files stay in your browser.</span>
        </button>

        <div role="status">{busy ? progress : ''}</div>

        <div className="controls">
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 13.5, fontWeight: 500 }}>
            Sort:
            <select
              className="select"
              value={sortMode}
              onChange={(e) => setSortMode(e.target.value as SortMode)}
            >
              <option value="courier-sku">Courier → SKU (Dispatch)</option>
              <option value="sku">SKU Only (Packing)</option>
              <option value="courier">Courier Only</option>
            </select>
          </label>

          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 13.5, fontWeight: 500 }}>
            <Grid2x2 size={15} /> Print layout:
            <select
              className="select"
              value={layout}
              onChange={(e) => setLayout(e.target.value as PageLayout)}
            >
              <option value="single">1 Label / Page (Thermal 4×6)</option>
              <option value="a4-4up">4 Labels / A4 Page (2×2 — Save 75% Paper)</option>
              <option value="a4-6up">6 Labels / A4 Page (2×3 — Save 83% Paper)</option>
            </select>
          </label>

          <label className="toggle">
            <input
              type="checkbox"
              checked={thermalCrop}
              onChange={(e) => setThermalCrop(e.target.checked)}
            />
            <Scissors size={15} /> Auto-crop shipping label
          </label>

          <button
            type="button"
            className={`btn sm${showPreview ? ' primary' : ''}`}
            onClick={() => setShowPreview((v) => !v)}
          >
            <Eye size={14} /> {showPreview ? 'Hide Print Preview' : 'Preview Sheet (4 / 6 / Thermal)'}
          </button>
        </div>

        {/* Live Pre-Print Sheet Preview (Layout Diagram before upload, Real Rendered Page 1 after upload) */}
        {showPreview && (
          <div
            style={{
              marginTop: 14,
              padding: 16,
              borderRadius: 16,
              background: 'var(--surface-2)',
              border: '1px solid var(--line)',
              display: 'flex',
              flexWrap: 'wrap',
              gap: 18,
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ flex: '1 1 240px', display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div>
                <span className="pill good">Live Pre-Print Preview</span>
                <h4 style={{ margin: '8px 0 4px', fontSize: 15 }}>
                  {layout === 'a4-6up'
                    ? '6 Labels per A4 Sheet (2×3 Grid)'
                    : layout === 'a4-4up'
                      ? '4 Labels per A4 Sheet (2×2 Grid)'
                      : '1 Label per Page (4×6 Thermal)'}
                </h4>
                <p style={{ margin: 0, fontSize: 12.5, color: 'var(--muted)', lineHeight: 1.5 }}>
                  {summary
                    ? `Showing your actual uploaded labels (${layout === 'a4-6up' ? `${Math.ceil(summary.totalLabels / 6)} A4 sheets for ${summary.totalLabels} labels` : layout === 'a4-4up' ? `${Math.ceil(summary.totalLabels / 4)} A4 sheets for ${summary.totalLabels} labels` : `${summary.totalLabels} thermal pages`}). Switch between 4 and 6 below to compare!`
                    : 'Compare how 4-per-A4 vs 6-per-A4 fits on paper. Once you upload a PDF, this preview renders your real shipping labels!'}
                </p>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                <button type="button" className={`btn sm${layout === 'single' ? ' primary' : ''}`} onClick={() => setLayout('single')}>
                  1 / Thermal
                </button>
                <button type="button" className={`btn sm${layout === 'a4-4up' ? ' primary' : ''}`} onClick={() => setLayout('a4-4up')}>
                  4 / A4 (2×2)
                </button>
                <button type="button" className={`btn sm${layout === 'a4-6up' ? ' primary' : ''}`} onClick={() => setLayout('a4-6up')}>
                  6 / A4 (2×3)
                </button>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'center', flex: '0 0 auto' }}>
              {summary && buffers.length > 0 ? (
                previewBusy ? (
                  <div
                    style={{
                      width: 210,
                      height: 296,
                      borderRadius: 10,
                      border: '1px solid var(--line)',
                      background: '#ffffff',
                      color: '#64748b',
                      display: 'grid',
                      placeItems: 'center',
                      fontSize: 12.5,
                    }}
                  >
                    Rendering Page 1…
                  </div>
                ) : previewUrl ? (
                  <img
                    src={previewUrl}
                    alt="Live output sheet preview"
                    style={{
                      width: layout === 'single' ? 190 : 220,
                      maxWidth: '100%',
                      height: 'auto',
                      borderRadius: 10,
                      border: '1px solid var(--line)',
                      boxShadow: '0 8px 24px rgba(15, 23, 42, 0.14)',
                      background: '#ffffff',
                    }}
                  />
                ) : null
              ) : (
                <div
                  style={{
                    width: layout === 'single' ? 140 : 184,
                    height: layout === 'single' ? 206 : 260,
                    borderRadius: 10,
                    border: '1.5px solid var(--line)',
                    background: '#ffffff',
                    padding: 10,
                    display: 'grid',
                    gridTemplateColumns: layout === 'single' ? '1fr' : '1fr 1fr',
                    gridTemplateRows:
                      layout === 'a4-6up'
                        ? 'repeat(3, 1fr)'
                        : layout === 'a4-4up'
                          ? 'repeat(2, 1fr)'
                          : '1fr',
                    gap: 8,
                    boxShadow: '0 8px 24px rgba(15, 23, 42, 0.10)',
                  }}
                >
                  {Array.from({ length: layout === 'a4-6up' ? 6 : layout === 'a4-4up' ? 4 : 1 }).map((_, idx) => (
                    <div
                      key={idx}
                      style={{
                        borderRadius: 6,
                        border: '1.5px dashed #60a5fa',
                        background: '#eff6ff',
                        padding: 6,
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        color: '#1e40af',
                        fontSize: 10,
                        fontWeight: 700,
                      }}
                    >
                      <span>Label #{idx + 1}</span>
                      <div style={{ height: 4, borderRadius: 2, background: '#93c5fd', width: '82%' }} />
                      <div style={{ height: 4, borderRadius: 2, background: '#bfdbfe', width: '60%' }} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {summary && (
          <div className="controls" style={{ paddingTop: 12, borderTop: '1px solid var(--line)' }}>
            <button type="button" className="btn primary" onClick={downloadSortedPdf} disabled={busy}>
              <Download size={15} /> Single Sorted PDF ({summary.totalLabels})
            </button>
            <button type="button" className="btn" onClick={downloadCourierZip} disabled={busy}>
              <Archive size={15} /> ZIP per Courier ({summary.byCourier.length} PDFs)
            </button>
            <button type="button" className="btn" onClick={downloadPicklist} disabled={busy}>
              <FileText size={15} /> Packing Picklist + AWB CSV
            </button>
          </div>
        )}

        {error && <div className="error-box" style={{ marginTop: 12 }}>{error}</div>}
      </div>

      {summary && (
        <>
          {/* Pre-Print Page Reconciliation Card */}
          <div
            className="card"
            style={{
              borderColor:
                allAccounted && summary.unknownLabels === 0
                  ? 'color-mix(in srgb, var(--good) 40%, var(--line))'
                  : 'color-mix(in srgb, var(--warn) 42%, var(--line))',
            }}
          >
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                {allAccounted && summary.unknownLabels === 0 ? (
                  <CheckCircle2 size={20} color="var(--good)" />
                ) : (
                  <AlertTriangle size={20} color="var(--warn)" />
                )}
                <div>
                  <strong style={{ fontSize: 15 }}>Pre-Print Reconciliation Check</strong>
                  <div style={{ fontSize: 12.5, color: 'var(--muted)' }}>
                    Confirm every input PDF page is accounted for before printing the batch.
                  </div>
                </div>
              </div>
              <span className={`pill ${allAccounted && summary.unknownLabels === 0 ? 'good' : 'warn'}`}>
                {allAccounted
                  ? summary.unknownLabels === 0
                    ? `✓ ${summary.totalLabels} / ${summary.inputPages} Pages Accounted · 0 Missing`
                    : `✓ ${summary.totalLabels} / ${summary.inputPages} Accounted · ${summary.unknownLabels} Needs Review`
                  : `⚠ Mismatch (${summary.totalLabels} / ${summary.inputPages})`}
              </span>
            </div>

            <div className="grid-4" style={{ marginTop: 14 }}>
              <div className="kpi">
                <div className="kpi-label">Input PDF Pages</div>
                <div className="kpi-val">{summary.inputPages}</div>
                <div className="kpi-sub">Total uploaded pages</div>
              </div>
              <div className="kpi good">
                <div className="kpi-label">Assigned to Couriers</div>
                <div className="kpi-val">{summary.assignedLabels}</div>
                <div className="kpi-sub">Matched courier partner</div>
              </div>
              <div className={`kpi ${summary.unknownLabels > 0 ? 'bad' : 'good'}`}>
                <div className="kpi-label">Needs Review (Unknown)</div>
                <div className="kpi-val">{summary.unknownLabels}</div>
                <div className="kpi-sub">
                  {summary.unknownLabels > 0 ? 'Reassign below before printing' : 'All labels identified'}
                </div>
              </div>
              <div className="kpi">
                <div className="kpi-label">Unique SKUs</div>
                <div className="kpi-val">{summary.bySku.length}</div>
                <div className="kpi-sub">Total units: {summary.totalQty}</div>
              </div>
            </div>
          </div>

          {/* Unknown / Needs Review Manual Reassignment + Inline Add New Delivery Partner Prompt */}
          {reviewLabels.length > 0 && (
            <div className="card">
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 12 }}>
                <div>
                  <h3 style={{ margin: 0, fontSize: 15 }}>
                    Pages Needing Review ({summary.unknownLabels} remaining)
                  </h3>
                  <p style={{ margin: '3px 0 0', fontSize: 12.5, color: 'var(--muted)' }}>
                    Assign a courier below so these pages get grouped into the right stack before you download or print.
                  </p>
                </div>
              </div>

              {(summary.unknownLabels > 0 || inlineBannerNote) && (
                <div
                  style={{
                    marginBottom: 14,
                    padding: 14,
                    borderRadius: 14,
                    background: 'var(--accent-soft)',
                    border: '1px solid color-mix(in srgb, var(--accent) 28%, transparent)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 10,
                  }}
                >
                  {summary.unknownLabels > 0 && (
                    <>
                      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                        <Sparkles size={17} color="var(--accent)" style={{ marginTop: 2, flexShrink: 0 }} />
                        <div>
                          <strong style={{ fontSize: 13.5, color: 'var(--ink)' }}>
                            {suggestedUnknownCouriers.length > 0
                              ? `We found ${suggestedUnknownCouriers.length} delivery partner${suggestedUnknownCouriers.length > 1 ? 's' : ''} not in your list — would you like to add ${suggestedUnknownCouriers.length > 1 ? 'them' : 'it'} now?`
                              : 'Found Unknown labels from a delivery partner not in your list? Add it right here!'}
                          </strong>
                          <div style={{ fontSize: 12.5, color: 'var(--muted)', marginTop: 2 }}>
                            No need to go to Couriers &amp; Print — add the partner here and we&apos;ll save it and re-sort this batch immediately.
                          </div>
                        </div>
                      </div>

                      {suggestedUnknownCouriers.length > 0 && (
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                          {suggestedUnknownCouriers.map((s) => (
                            <button
                              key={s.name}
                              type="button"
                              className="btn sm primary"
                              onClick={() => addPartnersInline([{ name: s.name, keywords: s.keywords }])}
                            >
                              <Plus size={13} /> Add {s.name} ({s.matchedPages} {s.matchedPages > 1 ? 'pages' : 'page'})
                            </button>
                          ))}
                          {suggestedUnknownCouriers.length > 1 && (
                            <button
                              type="button"
                              className="btn sm"
                              onClick={() =>
                                addPartnersInline(
                                  suggestedUnknownCouriers.map((s) => ({ name: s.name, keywords: s.keywords })),
                                )
                              }
                            >
                              <Plus size={13} /> Add All ({suggestedUnknownCouriers.length}) &amp; Re-Sort
                            </button>
                          )}
                        </div>
                      )}

                      <form
                        onSubmit={handleInlinePartnerSubmit}
                        style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}
                      >
                        <input
                          className="input"
                          type="text"
                          placeholder="Type new delivery partner name (e.g. Ekart, Shree Maruti)..."
                          value={inlinePartnerName}
                          onChange={(e) => setInlinePartnerName(e.target.value)}
                          style={{ flex: '1 1 220px', background: 'var(--surface)' }}
                        />
                        <button type="submit" className="btn sm primary" disabled={!inlinePartnerName.trim()}>
                          <Plus size={13} /> Add &amp; Re-Sort
                        </button>
                      </form>
                    </>
                  )}

                  {inlineBannerNote && (
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 7,
                        fontSize: 13,
                        fontWeight: 600,
                        color: 'var(--good)',
                      }}
                    >
                      <CheckCircle2 size={15} /> {inlineBannerNote}
                    </div>
                  )}
                </div>
              )}
              <div className="table-scroll">
                <table>
                  <thead>
                    <tr>
                      <th>Source PDF &amp; Page</th>
                      <th>AWB / Tracking</th>
                      <th>Detected SKU</th>
                      <th>Status</th>
                      <th className="num">Assign Courier</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reviewLabels.map((item) => {
                      const key = `${item.fileIndex}:${item.pageIndex}`;
                      const fixed = item.courier !== 'Unknown';
                      return (
                        <tr key={key}>
                          <td>
                            <strong>Page #{item.pageIndex + 1}</strong>
                            <div style={{ fontSize: 12, color: 'var(--muted)' }}>{item.fileName}</div>
                          </td>
                          <td style={{ fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', fontSize: 12.5 }}>
                            {item.awb}
                          </td>
                          <td>{item.sku}</td>
                          <td>
                            <span className={`pill ${fixed ? 'good' : 'warn'}`}>
                              {fixed ? `Assigned → ${item.courier}` : 'Needs Review'}
                            </span>
                          </td>
                          <td className="num">
                            <select
                              className="select"
                              value={item.courier}
                              onChange={(e) => reassignLabelCourier(item.fileIndex, item.pageIndex, e.target.value)}
                            >
                              {courierOptions.map((c) => (
                                <option key={c} value={c}>{c}</option>
                              ))}
                            </select>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <div className="grid-2">
            <div className="card">
              <h3 style={{ margin: '0 0 12px', fontSize: 15 }}>Courier Split</h3>
              <div className="table-scroll">
                <table>
                  <thead>
                    <tr><th>Courier</th><th className="num">Parcels</th><th className="num">Share</th></tr>
                  </thead>
                  <tbody>
                    {summary.byCourier.map((c) => (
                      <tr key={c.courier}>
                        <td>
                          <strong>{c.courier}</strong>
                          {c.courier === 'Unknown' && (
                            <span className="pill warn" style={{ marginLeft: 8 }}>Review</span>
                          )}
                        </td>
                        <td className="num">{c.count}</td>
                        <td className="num">{((c.count / summary.totalLabels) * 100).toFixed(0)}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="card">
              <h3 style={{ margin: '0 0 12px', fontSize: 15 }}>SKU Packing Picklist</h3>
              <div style={{ maxHeight: 340, overflowY: 'auto' }}>
                <table>
                  <thead>
                    <tr><th>SKU</th><th className="num">Labels</th><th className="num">Total Qty</th></tr>
                  </thead>
                  <tbody>
                    {summary.bySku.map((s) => (
                      <tr key={s.sku}>
                        <td>{s.sku}</td>
                        <td className="num">{s.labels}</td>
                        <td className="num"><strong>{s.qty}</strong></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Local Batch Processing History */}
      {history.length > 0 && (
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginBottom: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Clock size={16} color="var(--muted)" />
              <h3 style={{ margin: 0, fontSize: 15 }}>Recent Batch History</h3>
            </div>
            <button type="button" className="btn sm" onClick={clearHistory}>
              <Trash2 size={13} /> Clear
            </button>
          </div>
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Time</th>
                  <th className="num">Pages</th>
                  <th>Courier Breakdown</th>
                  <th className="num">Unknown</th>
                </tr>
              </thead>
              <tbody>
                {history.map((h) => (
                  <tr key={h.id}>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      <strong>{h.at}</strong>
                      <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>{h.files} PDF{h.files > 1 ? 's' : ''}</div>
                    </td>
                    <td className="num"><strong>{h.inputPages}</strong></td>
                    <td style={{ fontSize: 12.5, color: 'var(--muted)' }}>{h.couriers}</td>
                    <td className="num">
                      <span className={`pill ${h.unknownLabels > 0 ? 'warn' : 'good'}`}>
                        {h.unknownLabels}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
