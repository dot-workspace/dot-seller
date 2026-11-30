'use client';

import { useRef, useState } from 'react';
import { Archive, Download, FileText, Grid2x2, Scissors, Upload } from 'lucide-react';
import {
  buildCourierZip,
  buildSortedPdf,
  parseLabelPdfs,
  picklistToCsv,
  type LabelSummary,
  type PageLayout,
  type SortMode,
} from '@/lib/label-sorter';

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
      const courierText = res.summary.byCourier.map((c) => `${c.courier}: ${c.count}`).join(', ');
      const topSkus = res.summary.bySku
        .slice(0, 5)
        .map((s) => `${s.sku} (${s.qty})`)
        .join(', ');
      onContextChange(
        `Tab: Label Sorter | Total Labels: ${res.summary.totalLabels} | Total Qty: ${res.summary.totalQty} | Couriers: ${courierText} | Top SKUs: ${topSkus}`,
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to parse PDF files.');
    } finally {
      setBusy(false);
      setProgress('');
      if (inputRef.current) inputRef.current.value = '';
    }
  }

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

  return (
    <div className="stack">
      <div className="hero-bar">
        <div>
          <h1>Meesho Label Sorter & SKU Picklist</h1>
          <p>Sort labels by courier & SKU, crop 4×6 thermal or print 4-per-A4, and export a single PDF or separate PDF per courier (ZIP).</p>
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
          <Upload size={26} color="#2563eb" />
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
          <div className="grid-4">
            <div className="kpi">
              <div className="kpi-label">Total Labels</div>
              <div className="kpi-val">{summary.totalLabels}</div>
              <div className="kpi-sub">Total units: {summary.totalQty}</div>
            </div>
            <div className="kpi">
              <div className="kpi-label">Unique SKUs</div>
              <div className="kpi-val">{summary.bySku.length}</div>
              <div className="kpi-sub">Ready for packing picklist</div>
            </div>
            <div className="kpi">
              <div className="kpi-label">Courier Partners</div>
              <div className="kpi-val">{summary.byCourier.length}</div>
              <div className="kpi-sub">{summary.byCourier.map((c) => `${c.courier} (${c.count})`).join(' · ')}</div>
            </div>
          </div>

          <div className="grid-2">
            <div className="card">
              <h3 style={{ margin: '0 0 12px', fontSize: 15 }}>Courier Split</h3>
              <table>
                <thead>
                  <tr><th>Courier</th><th className="num">Parcels</th><th className="num">Share</th></tr>
                </thead>
                <tbody>
                  {summary.byCourier.map((c) => (
                    <tr key={c.courier}>
                      <td><strong>{c.courier}</strong></td>
                      <td className="num">{c.count}</td>
                      <td className="num">{((c.count / summary.totalLabels) * 100).toFixed(0)}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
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
    </div>
  );
}
