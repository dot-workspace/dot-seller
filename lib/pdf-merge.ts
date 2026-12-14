import { PDFDocument } from 'pdf-lib';

export interface MergeItem {
  id: string;
  name: string;
  size: number;
  pageCount: number;
  buffer: ArrayBuffer;
  /** Optional page selection like "1-3, 5, 8-" (1-based). Empty = all pages. */
  range: string;
}

export interface InspectResult {
  ok: boolean;
  pageCount: number;
  error?: string;
}

export async function inspectPdf(buffer: ArrayBuffer): Promise<InspectResult> {
  try {
    const doc = await PDFDocument.load(buffer.slice(0), { updateMetadata: false });
    return { ok: true, pageCount: doc.getPageCount() };
  } catch (e) {
    const msg = e instanceof Error ? e.message : '';
    if (/encrypt/i.test(msg)) {
      return { ok: false, pageCount: 0, error: 'Password-protected PDF — unlock it first.' };
    }
    return { ok: false, pageCount: 0, error: 'Could not read this PDF (corrupt or unsupported).' };
  }
}

/**
 * Parses "1-3, 5, 8-" into zero-based page indices (deduped, order preserved).
 * Returns null when the text is invalid. Empty text selects every page.
 */
export function parsePageRange(text: string, pageCount: number): number[] | null {
  const clean = text.trim();
  if (!clean) return Array.from({ length: pageCount }, (_, i) => i);

  const out: number[] = [];
  const seen = new Set<number>();
  const push = (n: number) => {
    if (!seen.has(n)) {
      seen.add(n);
      out.push(n);
    }
  };

  for (const rawPart of clean.split(',')) {
    const part = rawPart.trim();
    if (!part) continue;
    const single = part.match(/^(\d+)$/);
    const range = part.match(/^(\d*)\s*-\s*(\d*)$/);
    if (single) {
      const n = parseInt(single[1], 10);
      if (n < 1 || n > pageCount) return null;
      push(n - 1);
    } else if (range && (range[1] || range[2])) {
      const start = range[1] ? parseInt(range[1], 10) : 1;
      const end = range[2] ? parseInt(range[2], 10) : pageCount;
      if (start < 1 || end > pageCount || start > end) return null;
      for (let p = start; p <= end; p++) push(p - 1);
    } else {
      return null;
    }
  }
  return out.length ? out : null;
}

export function countSelectedPages(item: MergeItem): number {
  const sel = parsePageRange(item.range, item.pageCount);
  return sel ? sel.length : 0;
}

export async function mergePdfs(items: MergeItem[]): Promise<Uint8Array> {
  const out = await PDFDocument.create();
  for (const item of items) {
    const indices = parsePageRange(item.range, item.pageCount);
    if (!indices) {
      throw new Error(`Invalid page range "${item.range}" for ${item.name}.`);
    }
    const src = await PDFDocument.load(item.buffer.slice(0), { updateMetadata: false });
    const pages = await out.copyPages(src, indices);
    for (const page of pages) out.addPage(page);
  }
  out.setProducer('Dot Seller · Merge PDF');
  out.setCreator('Dot Seller');
  return out.save();
}

export function formatBytes(n: number): string {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(0)} KB`;
  return `${(n / (1024 * 1024)).toFixed(1)} MB`;
}
