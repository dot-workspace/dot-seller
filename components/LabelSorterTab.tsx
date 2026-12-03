'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Archive,
  CheckCircle2,
  Clock,
  Download,
  FileText,
  Grid2x2,
  Scissors,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  COURIER_OPTIONS,
  buildCourierZip,
  buildSortedPdf,
  parseLabelPdfs,
  picklistToCsv,
  summarizeLabels,
  type LabelSummary,
  type PageLayout,
  type SortMode,
} from '@/lib/label-sorter';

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
  onContextChange,
  onLabelsSorted,
}: {
  onContextChange: (summaryText: string) => void;
  onLabelsSorted: (count: number) => Promise<void>;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [drag, setDrag] = useState(false);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState('');
  const [error, setError] = useState('');
  const [sortMode, setSortMode] = useState<SortMode>('courier-sku');
  const [thermalCrop, setThermalCrop] = useState(true);
  const [layout, setLayout] = useState<PageLayout>('single');
  const [summary, setSummary] = useState<LabelSummary | null>(null);
  const [buffers, setBuffers] = useState<ArrayBuffer[]>([]);
  const [flaggedKeys, setFlaggedKeys] = useState<string[]>([]);
  const [history, setHistory] = useState<BatchHistoryItem[]>([]);

  useEffect(() => {
    setHistory(loadBatchHistory());
  }, []);

  function updateAiContext(next: LabelSummary) {
    const courierText = next.byCourier.map((c) => `${c.courier}: ${c.count}`).join(', ');
    const topSkus = next.bySku
      .slice(0, 5)
      .map((s) => `${s.sku} (${s.qty})`)
      .join(', ');
    onContextChange(
      `Tab: Label Sorter | Input Pages: ${next.inputPages} | Assigned: ${next.assignedLabels} | Unknown: ${next.unknownLabels} | Total Qty: ${next.totalQty} | Couriers: ${courierText} | Top SKUs: ${topSkus}`,
    );
  }

  async function handleFiles(fileList: FileList | null) {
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
      const res = await parseLabelPdfs(pdfs, (done, total) =>
        setProgress(`Scanning label ${done} of ${total}…`),
      );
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
      const layoutTag = layout === 'a4-4up' ? '-A4-4up' : '';
      triggerDownload(
        new Blob([copy], { type: 'application/pdf' }),
        `dot-seller-labels-${sortMode}${layoutTag}-${stamp}.pdf`,
      );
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
      const layoutTag = layout === 'a4-4up' ? '-A4-4up' : '';
      triggerDownload(zipBlob, `dot-seller-by-courier${layoutTag}-${stamp}.zip`);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not build courier ZIP.');
    } finally {
      setBusy(false);
      setProgress('');
    }
  }

  function downloadPicklist() {
    if (!summary) return;
    const csv = picklistToCsv(summary);
    const stamp = new Date().toISOString().slice(0, 10);
    triggerDownload(new Blob([csv], { type: 'text/csv;charset=utf-8' }), `dot-seller-picklist-${stamp}.csv`);
  }

  function clearHistory() {
    setHistory([]);
    saveBatchHistory([]);
  }

  const allAccounted = summary ? summary.inputPages === summary.totalLabels : false;

  return (
    <div className="stack">
      <div className="hero-bar">
        <div>
          <h1>Meesho Label Sorter &amp; SKU Picklist</h1>
          <p>Sort labels by courier &amp; SKU, verify 100% page reconciliation before printing, crop 4×6 thermal or 4-per-A4, and export a single PDF or courier ZIP.</p>
        </div>
      </div>

      <div className="card">
        <div
          className={`dropzone${drag ? ' drag' : ''}`}
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
          onDragLeave={() => setDrag(false)}
          onDrop={(e) => { e.preventDefault(); setDrag(false); handleFiles(e.dataTransfer.files); }}
        >
          <input
            ref={inputRef}
            type="file"
            accept=".pdf,application/pdf"
            multiple
            onChange={(e) => {
              void handleFiles(e.target.files);
            }}
          />
          <Upload size={26} color="var(--accent)" />
          <strong>{busy ? progress : 'Drop Meesho Shipping Label PDFs here (or click to browse)'}</strong>
          <span>Supports multiple PDFs · Valmo, Shadowfax, Delhivery, XpressBees · Files never leave your browser</span>
        </div>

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
              <option value="a4-4up">4 Labels / A4 Page (Optional — Save 75% Paper)</option>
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
        </div>

        {summary && (
          <div className="controls" style={{ paddingTop: 12, borderTop: '1px solid var(--line)' }}>
            <button type="button" className="btn primary" onClick={downloadSortedPdf} disabled={busy}>
              <Download size={15} /> Single Sorted PDF ({summary.totalLabels})
            </button>
            <button type="button" className="btn" onClick={downloadCourierZip} disabled={busy}>
              <Archive size={15} /> ZIP per Courier ({summary.byCourier.length} PDFs)
            </button>
            <button type="button" className="btn" onClick={downloadPicklist} disabled={busy}>
              <FileText size={15} /> Packing Picklist CSV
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

          {/* Unknown / Needs Review Manual Reassignment */}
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
              <div className="table-scroll">
                <table>
                  <thead>
                    <tr>
                      <th>Source PDF &amp; Page</th>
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
                              {COURIER_OPTIONS.map((c) => (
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
