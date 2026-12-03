import { PDFDocument, rgb } from 'pdf-lib';
import JSZip from 'jszip';

export type SortMode = 'courier-sku' | 'sku' | 'courier';
export type PageLayout = 'single' | 'a4-4up';

export interface ParsedLabel {
  fileIndex: number;
  fileName: string;
  pageIndex: number;
  courier: string;
  sku: string;
  qty: number;
  size: string;
}

export const COURIER_OPTIONS = [
  'Valmo',
  'Shadowfax',
  'Delhivery',
  'XpressBees',
  'Ecom Express',
  'BlueDart',
  'DTDC',
  'Unknown',
] as const;

export interface LabelSummary {
  inputPages: number;
  totalLabels: number;
  assignedLabels: number;
  unknownLabels: number;
  totalQty: number;
  byCourier: { courier: string; count: number }[];
  bySku: { sku: string; labels: number; qty: number; couriers: string[] }[];
  labels: ParsedLabel[];
}

const COURIER_RULES: [string, RegExp][] = [
  ['Valmo', /\bVALMO\b/i],
  ['Shadowfax', /\bSHADOW\s*FAX\b|\bSHADOFAX\b/i],
  ['Delhivery', /\bDELHIVERY\b|\bDELHIVRY\b|\bDELHVERY\b/i],
  ['XpressBees', /\bXPRESS\s*-?\s*BEES?\b/i],
  ['Ecom Express', /\bECOM\s*EXPRESS\b/i],
  ['BlueDart', /\bBLUE\s*DART\b/i],
  ['DTDC', /\bDTDC\b/i],
];

const COURIER_PRIORITY: Record<string, number> = {
  Valmo: 1,
  Shadowfax: 2,
  Delhivery: 3,
  XpressBees: 4,
  'Ecom Express': 5,
  BlueDart: 6,
  DTDC: 7,
  Unknown: 99,
};

function detectCourier(text: string): string {
  for (const [name, re] of COURIER_RULES) {
    if (re.test(text)) return name;
  }
  return 'Unknown';
}

function cleanSkuName(raw: string): string {
  const cleaned = raw
    .replace(/^(?:(?:Color|Order\s*No\.?|Qty|Size|SKU)\b[\s:.\-]*)+/i, '')
    .replace(/[\s:.\-]*(?:Color|Order\s*No\.?)\s*$/i, '')
    .trim();
  return cleaned || 'UNIDENTIFIED-SKU';
}

function detectSkuAndQty(text: string): { sku: string; qty: number; size: string } {
  const clean = text.replace(/\s+/g, ' ').trim();
  let sku = 'UNIDENTIFIED-SKU';
  let size = '-';
  let qty = 1;

  const tableMatch = clean.match(
    /SKU\s+(?:Size\s+)?Qty[\s\S]{0,80}?\b([A-Za-z0-9][A-Za-z0-9_\-./ ]{1,56}?)\s+(Free\s*Size|One\s*Size|XXS|XS|S|M|L|XL|XXL|2XL|3XL|4XL|5XL|\d{1,2}\s*(?:-\s*\d{1,2}\s*(?:Months|Years|Y|M)|cm|mm|in)?|-)\s+(\d{1,2})\b/i,
  );
  if (tableMatch) {
    sku = cleanSkuName(tableMatch[1]);
    size = tableMatch[2].trim();
    qty = Math.max(1, parseInt(tableMatch[3], 10) || 1);
    return { sku, qty, size };
  }

  const kvMatch = clean.match(/\bSKU(?:\s*ID)?\s*[:\-]\s*([A-Za-z0-9][A-Za-z0-9_\-./]{1,40})/i);
  if (kvMatch) sku = cleanSkuName(kvMatch[1]);

  const qtyMatch = clean.match(/\bQty\s*[:\-]?\s*(\d{1,2})\b/i);
  if (qtyMatch) qty = Math.max(1, parseInt(qtyMatch[1], 10) || 1);

  return { sku, qty, size };
}

export async function parseLabelPdfs(
  files: File[],
  onProgress?: (done: number, total: number) => void,
): Promise<{ summary: LabelSummary; buffers: ArrayBuffer[] }> {
  // Read all File bytes immediately before any async module import or input reset
  const buffers = await Promise.all(files.map((f) => f.arrayBuffer()));
  const emptyIdx = buffers.findIndex((buf) => !buf || buf.byteLength === 0);
  if (emptyIdx !== -1) {
    throw new Error(
      `"${files[emptyIdx]?.name || 'Selected file'}" is empty (0 bytes). Please choose a valid Meesho shipping label PDF.`,
    );
  }

  const pdfjs = await import('pdfjs-dist');
  if (!pdfjs.GlobalWorkerOptions.workerSrc) {
    pdfjs.GlobalWorkerOptions.workerSrc = new URL(
      'pdfjs-dist/build/pdf.worker.min.mjs',
      import.meta.url,
    ).toString();
  }

  const docs = await Promise.all(
    buffers.map((buf) => pdfjs.getDocument({ data: new Uint8Array(buf.slice(0)) }).promise),
  );

  const totalPages = docs.reduce((s, d) => s + d.numPages, 0);
  let processed = 0;
  const labels: ParsedLabel[] = [];

  for (let fi = 0; fi < docs.length; fi++) {
    const doc = docs[fi];
    for (let pi = 0; pi < doc.numPages; pi++) {
      const page = await doc.getPage(pi + 1);
      const content = await page.getTextContent();
      const text = content.items
        .map((it) => ('str' in it ? it.str : ''))
        .join(' ');
      const courier = detectCourier(text);
      const { sku, qty, size } = detectSkuAndQty(text);
      labels.push({
        fileIndex: fi,
        fileName: files[fi].name,
        pageIndex: pi,
        courier,
        sku,
        qty,
        size,
      });
      processed += 1;
      onProgress?.(processed, totalPages);
    }
  }

  return {
    buffers,
    summary: summarizeLabels(labels, totalPages),
  };
}

export function summarizeLabels(labels: ParsedLabel[], inputPages = labels.length): LabelSummary {
  const courierMap = new Map<string, number>();
  const skuMap = new Map<string, { labels: number; qty: number; couriers: Set<string> }>();
  let unknownLabels = 0;

  for (const l of labels) {
    if (l.courier === 'Unknown') unknownLabels += 1;
    courierMap.set(l.courier, (courierMap.get(l.courier) ?? 0) + 1);
    const cur = skuMap.get(l.sku) ?? { labels: 0, qty: 0, couriers: new Set<string>() };
    cur.labels += 1;
    cur.qty += l.qty;
    cur.couriers.add(l.courier);
    skuMap.set(l.sku, cur);
  }

  const byCourier = [...courierMap.entries()]
    .map(([courier, count]) => ({ courier, count }))
    .sort((a, b) => (COURIER_PRIORITY[a.courier] ?? 50) - (COURIER_PRIORITY[b.courier] ?? 50));

  const bySku = [...skuMap.entries()]
    .map(([sku, v]) => ({ sku, labels: v.labels, qty: v.qty, couriers: [...v.couriers] }))
    .sort((a, b) => b.qty - a.qty || a.sku.localeCompare(b.sku));

  return {
    inputPages,
    totalLabels: labels.length,
    assignedLabels: labels.length - unknownLabels,
    unknownLabels,
    totalQty: labels.reduce((s, l) => s + l.qty, 0),
    byCourier,
    bySku,
    labels,
  };
}

function sortLabels(labels: ParsedLabel[], mode: SortMode): ParsedLabel[] {
  return [...labels].sort((a, b) => {
    const ca = COURIER_PRIORITY[a.courier] ?? 50;
    const cb = COURIER_PRIORITY[b.courier] ?? 50;
    if (mode === 'courier') return ca - cb || a.pageIndex - b.pageIndex;
    if (mode === 'sku') return a.sku.localeCompare(b.sku) || ca - cb;
    return ca - cb || a.sku.localeCompare(b.sku) || a.pageIndex - b.pageIndex;
  });
}

async function buildPdfFromOrdered(
  srcDocs: PDFDocument[],
  ordered: ParsedLabel[],
  thermalCrop: boolean,
  layout: PageLayout,
): Promise<Uint8Array> {
  const outDoc = await PDFDocument.create();

  if (layout === 'single') {
    for (const item of ordered) {
      const [copied] = await outDoc.copyPages(srcDocs[item.fileIndex], [item.pageIndex]);
      if (thermalCrop) {
        const { width, height } = copied.getSize();
        if (height > width * 1.2) {
          const cropBottom = Math.round(height * 0.47);
          copied.setCropBox(0, cropBottom, width, height - cropBottom);
          copied.setMediaBox(0, cropBottom, width, height - cropBottom);
        }
      }
      outDoc.addPage(copied);
    }
    return outDoc.save();
  }

  // Optional 4 Labels per A4 Page (2x2 grid — saves 75% paper on standard A4 printers)
  const A4_W = 595.28;
  const A4_H = 841.89;
  const margin = 16;
  const gap = 12;
  const cellW = (A4_W - margin * 2 - gap) / 2;
  const cellH = (A4_H - margin * 2 - gap) / 2;

  const slots = [
    { x: margin, y: A4_H - margin - cellH }, // Top-left
    { x: margin + cellW + gap, y: A4_H - margin - cellH }, // Top-right
    { x: margin, y: margin }, // Bottom-left
    { x: margin + cellW + gap, y: margin }, // Bottom-right
  ];

  for (let i = 0; i < ordered.length; i += 4) {
    const batch = ordered.slice(i, i + 4);
    const sheet = outDoc.addPage([A4_W, A4_H]);

    // Subtle cut guides down the middle
    const midX = A4_W / 2;
    const midY = A4_H / 2;
    sheet.drawLine({
      start: { x: midX, y: margin },
      end: { x: midX, y: A4_H - margin },
      thickness: 0.5,
      color: rgb(0.82, 0.84, 0.88),
      dashArray: [4, 4],
    });
    sheet.drawLine({
      start: { x: margin, y: midY },
      end: { x: A4_W - margin, y: midY },
      thickness: 0.5,
      color: rgb(0.82, 0.84, 0.88),
      dashArray: [4, 4],
    });

    for (let s = 0; s < batch.length; s++) {
      const item = batch[s];
      const srcPage = srcDocs[item.fileIndex].getPage(item.pageIndex);
      const { width, height } = srcPage.getSize();
      const bbox =
        thermalCrop && height > width * 1.2
          ? { left: 0, bottom: Math.round(height * 0.47), right: width, top: height }
          : undefined;
      const embedded = await outDoc.embedPage(srcPage, bbox);
      const scale = Math.min(cellW / embedded.width, cellH / embedded.height);
      const drawW = embedded.width * scale;
      const drawH = embedded.height * scale;
      const slot = slots[s];
      sheet.drawPage(embedded, {
        x: slot.x + (cellW - drawW) / 2,
        y: slot.y + (cellH - drawH) / 2,
        width: drawW,
        height: drawH,
      });
    }
  }

  return outDoc.save();
}

export async function buildSortedPdf(
  buffers: ArrayBuffer[],
  labels: ParsedLabel[],
  mode: SortMode,
  thermalCrop: boolean,
  layout: PageLayout = 'single',
): Promise<Uint8Array> {
  const srcDocs = await Promise.all(buffers.map((b) => PDFDocument.load(b)));
  const ordered = sortLabels(labels, mode);
  return buildPdfFromOrdered(srcDocs, ordered, thermalCrop, layout);
}

export async function buildCourierZip(
  buffers: ArrayBuffer[],
  summary: LabelSummary,
  mode: SortMode,
  thermalCrop: boolean,
  layout: PageLayout = 'single',
): Promise<Blob> {
  const srcDocs = await Promise.all(buffers.map((b) => PDFDocument.load(b)));
  const ordered = sortLabels(summary.labels, mode);
  const groups = new Map<string, ParsedLabel[]>();
  for (const item of ordered) {
    const arr = groups.get(item.courier) ?? [];
    arr.push(item);
    groups.set(item.courier, arr);
  }

  const zip = new JSZip();
  for (const [courier, items] of groups.entries()) {
    const bytes = await buildPdfFromOrdered(srcDocs, items, thermalCrop, layout);
    const safeName = courier.replace(/[^A-Za-z0-9_-]+/g, '_');
    const suffix = layout === 'a4-4up' ? '_A4_4up' : '';
    zip.file(`${safeName}_${items.length}${suffix}.pdf`, bytes);
  }
  zip.file('SKU_Picklist.csv', picklistToCsv(summary));
  return zip.generateAsync({ type: 'blob' });
}

export function picklistToCsv(summary: LabelSummary): string {
  const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
  const rows = [
    ['SKU', 'Labels', 'Total Qty', 'Couriers'].map(esc).join(','),
    ...summary.bySku.map((r) => [r.sku, r.labels, r.qty, r.couriers.join(' / ')].map(esc).join(',')),
  ];
  return rows.join('\n');
}
