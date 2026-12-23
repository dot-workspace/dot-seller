'use client';

import { trackTraffic } from '@/lib/traffic-client';
import { useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowDown,
  ArrowDownAZ,
  ArrowLeft,
  ArrowUp,
  ArrowUpAZ,
  CheckCircle2,
  ChevronRight,
  Download,
  FilePlus2,
  GripVertical,
  Layers,
  Plus,
  Scissors,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  countSelectedPages,
  formatBytes,
  inspectPdf,
  mergePdfs,
  parsePageRange,
  type MergeItem,
} from '@/lib/pdf-merge';
import { setPendingSortFile } from '@/lib/pending-pdf-handoff';

interface MergedResult {
  file: File;
  fileName: string;
  pageCount: number;
  sourceCount: number;
  size: number;
}

function triggerDownload(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function defaultOutputName(): string {
  return `merged-${new Date().toISOString().slice(0, 10)}`;
}

function sanitizeFileName(raw: string): string {
  const cleaned = raw
    .trim()
    .replace(/\.pdf$/i, '')
    .replace(/[\\/:*?"<>|]+/g, '-')
    .slice(0, 80);
  return `${cleaned || defaultOutputName()}.pdf`;
}

export default function MergePdfTab({
  headingLevel = 1,
  onContextChange,
  onContinueToSort,
}: {
  headingLevel?: 1 | 2;
  onContextChange?: (summaryText: string) => void;
  onContinueToSort?: (file: File) => void;
}) {
  const Heading = headingLevel === 2 ? 'h2' : 'h1';
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [items, setItems] = useState<MergeItem[]>([]);
  const [rejected, setRejected] = useState<string[]>([]);
  const [drag, setDrag] = useState(false);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [overIndex, setOverIndex] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState('');
  const [mergedResult, setMergedResult] = useState<MergedResult | null>(null);
  const [outputName, setOutputName] = useState(defaultOutputName());

  const totals = useMemo(() => {
    let pages = 0;
    let bytes = 0;
    let invalid = 0;
    for (const item of items) {
      bytes += item.size;
      if (parsePageRange(item.range, item.pageCount) === null) invalid += 1;
      else pages += countSelectedPages(item);
    }
    return { pages, bytes, invalid };
  }, [items]);

  function publishContext(next: MergeItem[]) {
    if (!onContextChange) return;
    const pages = next.reduce((s, i) => s + countSelectedPages(i), 0);
    onContextChange(
      next.length
        ? `Tab: Merge PDF | Files queued: ${next.length} | Pages in merged output: ${pages}`
        : 'Tab: Merge PDF | No PDFs added yet.',
    );
  }

  function commit(next: MergeItem[]) {
    setItems(next);
    setDone('');
    setMergedResult(null);
    publishContext(next);
  }

  async function addFiles(fileList: FileList | File[] | null) {
    if (!fileList || !fileList.length) return;
    const files = Array.from(fileList);
    const pdfs = files.filter(
      (f) => f.type === 'application/pdf' || f.name.toLowerCase().endsWith('.pdf'),
    );
    const skipped = files.length - pdfs.length;

    setError('');
    setDone('');
    setBusy(true);
    const added: MergeItem[] = [];
    const bad: string[] = skipped > 0 ? [`${skipped} non-PDF file${skipped > 1 ? 's' : ''} skipped.`] : [];

    try {
      for (let i = 0; i < pdfs.length; i++) {
        const file = pdfs[i];
        setProgress(`Reading ${file.name} (${i + 1} of ${pdfs.length})…`);
        const buffer = await file.arrayBuffer();
        if (!buffer.byteLength) {
          bad.push(`${file.name}: file is empty (0 bytes).`);
          continue;
        }
        const info = await inspectPdf(buffer);
        if (!info.ok) {
          bad.push(`${file.name}: ${info.error}`);
          continue;
        }
        added.push({
          id: `m_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
          name: file.name,
          size: file.size,
          pageCount: info.pageCount,
          buffer,
          range: '',
        });
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not read the selected files.');
    } finally {
      setBusy(false);
      setProgress('');
      if (inputRef.current) inputRef.current.value = '';
    }

    setRejected(bad);
    if (added.length) commit([...items, ...added]);
  }

  function move(from: number, to: number) {
    if (to < 0 || to >= items.length || from === to) return;
    const next = [...items];
    const [picked] = next.splice(from, 1);
    next.splice(to, 0, picked);
    commit(next);
  }

  function remove(id: string) {
    commit(items.filter((i) => i.id !== id));
  }

  function setRange(id: string, range: string) {
    const next = items.map((i) => (i.id === id ? { ...i, range } : i));
    setItems(next);
    setDone('');
    publishContext(next);
  }

  function sortByName(dir: 1 | -1) {
    commit(
      [...items].sort(
        (a, b) => dir * a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' }),
      ),
    );
  }

  function clearAll() {
    setRejected([]);
    setError('');
    commit([]);
  }

  async function handleMerge() {
    if (items.length < 2) {
      setError('Add at least 2 PDFs to merge.');
      return;
    }
    if (totals.invalid > 0) {
      setError('Fix the highlighted page ranges before merging.');
      return;
    }
    setError('');
    setDone('');
    setBusy(true);
    setProgress(`Merging ${items.length} PDFs…`);
    try {
      const bytes = await mergePdfs(items);
      const copy = new Uint8Array(bytes.length);
      copy.set(bytes);
      const fileName = sanitizeFileName(outputName);
      const mergedFile = new File([copy], fileName, { type: 'application/pdf' });
      trackTraffic('merge_pdf');
      setMergedResult({
        file: mergedFile,
        fileName,
        pageCount: totals.pages,
        sourceCount: items.length,
        size: copy.length,
      });
      setDone(`Merged ${totals.pages} pages from ${items.length} PDFs (${formatBytes(copy.length)}).`);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not merge these PDFs.');
    } finally {
      setBusy(false);
      setProgress('');
    }
  }

  function handleDownloadMerged() {
    if (!mergedResult) return;
    triggerDownload(mergedResult.file, mergedResult.fileName);
  }

  function handleContinueToLabelSort() {
    if (!mergedResult) return;
    if (onContinueToSort) {
      onContinueToSort(mergedResult.file);
      return;
    }
    setPendingSortFile(mergedResult.file);
    router.push('/meesho-label-cropper');
  }

  if (mergedResult) {
    return (
      <div className="merge-done-shell">
        <div className="merge-done-hero">
          <div className="merge-done-badge">
            <CheckCircle2 size={18} />
            <span>
              {mergedResult.pageCount} pages from {mergedResult.sourceCount} PDFs · {formatBytes(mergedResult.size)}
            </span>
          </div>
          <h2>PDFs have been merged!</h2>
          <p className="merge-done-filename">{mergedResult.fileName}</p>

          <div className="merge-done-actions">
            <button
              type="button"
              className="merge-done-back"
              aria-label="Back to Merge PDF list"
              title="Back to file list"
              onClick={() => setMergedResult(null)}
            >
              <ArrowLeft size={18} />
            </button>
            <button
              type="button"
              className="merge-done-download"
              onClick={handleDownloadMerged}
            >
              <Download size={20} />
              Download merged PDF
            </button>
          </div>
        </div>

        <div className="merge-continue-card">
          <h3>Continue to...</h3>
          <button
            type="button"
            className="merge-continue-option"
            onClick={handleContinueToLabelSort}
          >
            <span className="merge-continue-icon" aria-hidden="true">
              <Scissors size={20} />
            </span>
            <span className="merge-continue-copy">
              <strong>Continue with Label Sorting &amp; Cropping</strong>
              <small>
                Auto-sort this merged PDF by courier &amp; SKU, crop 4×6 thermal or 6-on-A4, and export AWB picklist — without re-uploading.
              </small>
            </span>
            <ChevronRight size={20} className="merge-continue-arrow" aria-hidden="true" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="stack">
      <div className="hero-bar">
        <div>
          <Heading className="merge-tool-heading">Merge PDF</Heading>
          <p>
            Combine multiple PDFs into one file — reorder them, pick page ranges, and download. Everything happens in your browser; nothing is uploaded.
          </p>
        </div>
      </div>

      <div className="card">
        <div
          className={`dropzone${drag ? ' drag' : ''}`}
          role="button"
          tabIndex={0}
          onClick={() => inputRef.current?.click()}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              inputRef.current?.click();
            }
          }}
          onDragOver={(e) => {
            e.preventDefault();
            setDrag(true);
          }}
          onDragLeave={() => setDrag(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDrag(false);
            void addFiles(e.dataTransfer.files);
          }}
        >
          <input
            ref={inputRef}
            type="file"
            accept=".pdf,application/pdf"
            multiple
            onChange={(e) => {
              void addFiles(e.target.files);
            }}
          />
          <Upload size={26} color="var(--accent)" />
          <strong>
            {busy && progress
              ? progress
              : items.length
                ? 'Drop more PDFs here to add them to the list'
                : 'Drop PDFs here (or click to browse)'}
          </strong>
          <span>Select several files at once · Order = merge order · Files never leave your browser</span>
        </div>

        {rejected.length > 0 && (
          <div className="notice" style={{ marginTop: 12 }}>
            {rejected.map((r) => (
              <div key={r}>{r}</div>
            ))}
          </div>
        )}
        {error && <div className="error-box" style={{ marginTop: 12 }}>{error}</div>}
        {done && (
          <div className="notice" style={{ marginTop: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
            <CheckCircle2 size={16} /> {done}
          </div>
        )}
      </div>

      {items.length > 0 && (
        <>
          <div className="grid-4">
            <div className="kpi">
              <div className="kpi-label">PDFs queued</div>
              <div className="kpi-val">{items.length}</div>
              <div className="kpi-sub">{formatBytes(totals.bytes)} total input</div>
            </div>
            <div className="kpi good">
              <div className="kpi-label">Pages in output</div>
              <div className="kpi-val">{totals.pages}</div>
              <div className="kpi-sub">After applying page ranges</div>
            </div>
          </div>

          <div className="card">
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 10,
                marginBottom: 12,
              }}
            >
              <div>
                <h3 style={{ margin: 0, fontSize: 15.5 }}>Merge order</h3>
                <p style={{ margin: '3px 0 0', fontSize: 12.5, color: 'var(--muted)' }}>
                  Drag rows (or use the arrows) to reorder. Leave &quot;Pages&quot; empty to include every page, or type e.g. <code>1-3, 5, 8-</code>.
                </p>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                <button type="button" className="btn sm" onClick={() => sortByName(1)} disabled={items.length < 2}>
                  <ArrowDownAZ size={14} /> A → Z
                </button>
                <button type="button" className="btn sm" onClick={() => sortByName(-1)} disabled={items.length < 2}>
                  <ArrowUpAZ size={14} /> Z → A
                </button>
                <button type="button" className="btn sm" onClick={() => inputRef.current?.click()}>
                  <Plus size={14} /> Add PDFs
                </button>
                <button type="button" className="btn sm" onClick={clearAll}>
                  <Trash2 size={14} /> Clear all
                </button>
              </div>
            </div>

            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th style={{ width: 28 }} aria-label="Reorder" />
                    <th style={{ width: 36 }}>#</th>
                    <th>File</th>
                    <th className="num">Pages</th>
                    <th style={{ minWidth: 130 }}>Use pages</th>
                    <th className="num">Move / Remove</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item, idx) => {
                    const selected = parsePageRange(item.range, item.pageCount);
                    const invalid = selected === null;
                    const isOver = overIndex === idx && dragIndex !== null && dragIndex !== idx;
                    return (
                      <tr
                        key={item.id}
                        draggable
                        onDragStart={() => setDragIndex(idx)}
                        onDragOver={(e) => {
                          e.preventDefault();
                          setOverIndex(idx);
                        }}
                        onDrop={(e) => {
                          e.preventDefault();
                          if (dragIndex !== null) move(dragIndex, idx);
                          setDragIndex(null);
                          setOverIndex(null);
                        }}
                        onDragEnd={() => {
                          setDragIndex(null);
                          setOverIndex(null);
                        }}
                        style={{
                          opacity: dragIndex === idx ? 0.45 : 1,
                          outline: isOver ? '2px solid var(--accent)' : undefined,
                          outlineOffset: -2,
                        }}
                      >
                        <td style={{ color: 'var(--muted)', cursor: 'grab' }}>
                          <GripVertical size={16} aria-hidden="true" />
                        </td>
                        <td><strong>{idx + 1}</strong></td>
                        <td>
                          <div style={{ fontWeight: 600, wordBreak: 'break-word' }}>{item.name}</div>
                          <div style={{ fontSize: 12, color: 'var(--muted)' }}>{formatBytes(item.size)}</div>
                        </td>
                        <td className="num">
                          {invalid ? item.pageCount : selected.length}
                          <span style={{ color: 'var(--muted)' }}> / {item.pageCount}</span>
                        </td>
                        <td>
                          <input
                            className="input"
                            type="text"
                            inputMode="text"
                            placeholder="All pages"
                            aria-label={`Pages to include from ${item.name}`}
                            aria-invalid={invalid}
                            value={item.range}
                            onChange={(e) => setRange(item.id, e.target.value)}
                            style={{
                              width: '100%',
                              borderColor: invalid ? 'var(--bad)' : undefined,
                            }}
                          />
                          {invalid && (
                            <div style={{ fontSize: 11.5, color: 'var(--bad)', marginTop: 3 }}>
                              Use 1–{item.pageCount}, like 1-3, 5
                            </div>
                          )}
                        </td>
                        <td className="num" style={{ whiteSpace: 'nowrap' }}>
                          <button
                            type="button"
                            className="icon-btn"
                            style={{ display: 'inline-grid' }}
                            aria-label={`Move ${item.name} up`}
                            disabled={idx === 0}
                            onClick={() => move(idx, idx - 1)}
                          >
                            <ArrowUp size={15} />
                          </button>
                          <button
                            type="button"
                            className="icon-btn"
                            style={{ display: 'inline-grid' }}
                            aria-label={`Move ${item.name} down`}
                            disabled={idx === items.length - 1}
                            onClick={() => move(idx, idx + 1)}
                          >
                            <ArrowDown size={15} />
                          </button>
                          <button
                            type="button"
                            className="icon-btn"
                            style={{ display: 'inline-grid' }}
                            aria-label={`Remove ${item.name}`}
                            onClick={() => remove(item.id)}
                          >
                            <Trash2 size={15} />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="controls" style={{ paddingTop: 14, borderTop: '1px solid var(--line)' }}>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 13.5, fontWeight: 500, flex: '1 1 260px' }}>
                <FilePlus2 size={15} /> File name:
                <input
                  className="input"
                  type="text"
                  value={outputName}
                  onChange={(e) => setOutputName(e.target.value)}
                  placeholder={defaultOutputName()}
                  style={{ flex: 1, minWidth: 0 }}
                />
                <span style={{ color: 'var(--muted)' }}>.pdf</span>
              </label>
              <button
                type="button"
                className="btn primary"
                onClick={handleMerge}
                disabled={busy || items.length < 2 || totals.invalid > 0}
              >
                {busy ? (
                  <>
                    <Layers size={15} /> Merging…
                  </>
                ) : (
                  <>
                    <Layers size={15} /> Merge {items.length} PDFs
                  </>
                )}
              </button>
            </div>
            {items.length < 2 && (
              <p style={{ margin: '10px 0 0', fontSize: 12.5, color: 'var(--muted)' }}>
                Add one more PDF to enable merging.
              </p>
            )}
          </div>
        </>
      )}
    </div>
  );
}
