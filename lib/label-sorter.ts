import { PDFDocument, rgb } from 'pdf-lib';
import JSZip from 'jszip';

export type SortMode = 'courier-sku' | 'sku' | 'courier';
export type PageLayout = 'single' | 'a4-4up' | 'a4-6up';

export interface CustomCourier {
  id: string;
  name: string;
  keywords: string[];
}

const CUSTOM_COURIERS_KEY = 'dot_seller:custom_couriers:v1';

export const DEFAULT_COURIERS = [
  'Valmo',
  'Shadowfax',
  'Delhivery',
  'XpressBees',
  'Ecom Express',
  'BlueDart',
  'DTDC',
] as const;

export const LAYOUT_PREF_KEY = 'dot_seller:default_layout:v1';

export function loadCustomCouriers(): CustomCourier[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(CUSTOM_COURIERS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((c) => c && typeof c.name === 'string' && c.name.trim())
      .map((c) => ({
        id: typeof c.id === 'string' ? c.id : `cc_${c.name}`,
        name: c.name.trim(),
        keywords: Array.isArray(c.keywords)
          ? c.keywords.map((k: unknown) => String(k).trim()).filter(Boolean)
          : [c.name.trim()],
      }));
  } catch {
    return [];
  }
}

export function saveCustomCouriers(list: CustomCourier[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(CUSTOM_COURIERS_KEY, JSON.stringify(list));
  } catch {
    // ignore storage errors
  }
}

export function getAllCourierOptions(customCouriers: CustomCourier[] = []): string[] {
  const seen = new Set<string>(DEFAULT_COURIERS.map((c) => c.toLowerCase()));
  const extras: string[] = [];
  for (const c of customCouriers) {
    const key = c.name.trim().toLowerCase();
    if (key && key !== 'unknown' && !seen.has(key)) {
      seen.add(key);
      extras.push(c.name.trim());
    }
  }
  return [...DEFAULT_COURIERS, ...extras, 'Unknown'];
}

export interface ParsedLabel {
  fileIndex: number;
  fileName: string;
  pageIndex: number;
  courier: string;
  awb: string;
  sku: string;
  qty: number;
  size: string;
  rawText?: string;
}

export interface SuggestedCourier {
  name: string;
  keywords: string[];
  matchedPages: number;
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
  Unknown: 999,
};

function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function detectCourier(text: string, customCouriers: CustomCourier[] = []): string {
  for (const [name, re] of COURIER_RULES) {
    if (re.test(text)) return name;
  }
  for (const custom of customCouriers) {
    const terms = custom.keywords.length > 0 ? custom.keywords : [custom.name];
    for (const term of terms) {
      const clean = term.trim();
      if (!clean) continue;
      const pattern = new RegExp(`\\b${escapeRegex(clean).replace(/\s+/g, '\\s*')}\\b`, 'i');
      if (pattern.test(text)) return custom.name;
    }
  }
  return 'Unknown';
}

const KNOWN_EXTRA_COURIERS: { name: string; keywords: string[]; pattern: RegExp }[] = [
  { name: 'Ekart', keywords: ['EKART', 'E-KART', 'EKART LOGISTICS'], pattern: /\bE-?KART(?:\s*LOGISTICS)?\b/i },
  { name: 'Amazon ATS', keywords: ['ATS', 'AMAZON TRANSPORTATION', 'AMAZON SHIPPING'], pattern: /\b(?:AMAZON\s+TRANSPORTATION|AMAZON\s+SHIPPING|ATSPL|ATS)\b/i },
  { name: 'Shree Maruti', keywords: ['SHREE MARUTI', 'MARUTI COURIER'], pattern: /\b(?:SHREE\s*MARUTI|MARUTI\s*COURIER)\b/i },
  { name: 'India Post', keywords: ['INDIA POST', 'SPEED POST'], pattern: /\b(?:INDIA\s*POST|SPEED\s*POST)\b/i },
  { name: 'Trackon', keywords: ['TRACKON'], pattern: /\bTRACKON\b/i },
  { name: 'Professional Courier', keywords: ['PROFESSIONAL COURIER', 'TPC'], pattern: /\b(?:PROFESSIONAL\s*COURIER|THE\s*PROFESSIONAL)\b/i },
  { name: 'Gati', keywords: ['GATI', 'ALLCARGO GATI'], pattern: /\b(?:ALLCARGO\s*)?GATI\b/i },
  { name: 'Safexpress', keywords: ['SAFEXPRESS'], pattern: /\bSAFEXPRESS\b/i },
  { name: 'Smartr', keywords: ['SMARTR', 'SMARTR LOGISTICS'], pattern: /\bSMARTR(?:\s*LOGISTICS)?\b/i },
  { name: 'Loadshare', keywords: ['LOADSHARE'], pattern: /\bLOADSHARE\b/i },
  { name: 'Kerry Indev', keywords: ['KERRY INDEV', 'INDEV'], pattern: /\bKERRY\s*INDEV\b/i },
  { name: 'Shiprocket', keywords: ['SHIPROCKET'], pattern: /\bSHIPROCKET\b/i },
  { name: 'Shree Tirupati', keywords: ['SHREE TIRUPATI', 'TIRUPATI COURIER'], pattern: /\b(?:SHREE\s*)?TIRUPATI\s*COURIER\b/i },
  { name: 'Anjani Courier', keywords: ['ANJANI', 'SHREE ANJANI'], pattern: /\b(?:SHREE\s*)?ANJANI(?:\s*COURIER)?\b/i },
  { name: 'Aramex', keywords: ['ARAMEX'], pattern: /\bARAMEX\b/i },
  { name: 'DHL', keywords: ['DHL'], pattern: /\bDHL\b/i },
  { name: 'FedEx', keywords: ['FEDEX'], pattern: /\bFEDEX\b/i },
  { name: 'Rivigo', keywords: ['RIVIGO'], pattern: /\bRIVIGO\b/i },
];

export function detectSuggestedCouriersFromUnknown(
  labels: ParsedLabel[],
  existingCustom: CustomCourier[] = [],
): SuggestedCourier[] {
  const existingNames = new Set([
    ...DEFAULT_COURIERS.map((c) => c.toLowerCase()),
    ...existingCustom.map((c) => c.name.toLowerCase()),
  ]);
  const counts = new Map<string, { name: string; keywords: string[]; matchedPages: number }>();

  for (const label of labels) {
    if (label.courier !== 'Unknown' || !label.rawText) continue;
    for (const candidate of KNOWN_EXTRA_COURIERS) {
      if (existingNames.has(candidate.name.toLowerCase())) continue;
      if (candidate.pattern.test(label.rawText)) {
        const cur = counts.get(candidate.name) ?? {
          name: candidate.name,
          keywords: candidate.keywords,
          matchedPages: 0,
        };
        cur.matchedPages += 1;
        counts.set(candidate.name, cur);
        break;
      }
    }
  }

  return [...counts.values()].sort((a, b) => b.matchedPages - a.matchedPages);
}

export function reclassifyUnknownLabels(
  labels: ParsedLabel[],
  customCouriers: CustomCourier[],
): ParsedLabel[] {
  return labels.map((l) => {
    if (l.courier !== 'Unknown' || !l.rawText) return l;
    const nextCourier = detectCourier(l.rawText, customCouriers);
    return nextCourier !== 'Unknown' ? { ...l, courier: nextCourier } : l;
  });
}

function detectAwb(text: string): string {
  const clean = text.replace(/\s+/g, ' ').trim();

  // 1. Explicit AWB / Tracking label
  const labeled = clean.match(
    /\b(?:AWB(?:\s*(?:No\.?|Number|#))?|Tracking(?:\s*(?:No\.?|Number|ID))?)\s*[:#\-]?\s*([A-Z0-9]{8,22})\b/i,
  );
  if (labeled && /\d{5,}/.test(labeled[1])) return labeled[1].toUpperCase();

  // 2. Known Indian courier barcode prefixes (Valmo VL..., Shadowfax SF..., XpressBees XB..., Ekart FMPC/FMPP..., Ecom EC..., BlueDart BD...)
  const prefixed = clean.match(/\b((?:VL|SF|XB|EC|BD|FMPC|FMPP|MP|MY)[A-Z0-9]{8,18})\b/);
  if (prefixed && /\d{6,}/.test(prefixed[1])) return prefixed[1].toUpperCase();

  // 3. Standalone 12-16 digit numeric AWB (Delhivery / XpressBees / Ecom Express), skipping Order/Invoice/GST numbers
  const stripped = clean
    .replace(/\b(?:Sub\s*)?Order\s*(?:No\.?|ID)?\s*[:#\-]?\s*[A-Z0-9_\-]{6,24}/gi, ' ')
    .replace(/\bInvoice\s*(?:No\.?|Number)?\s*[:#\-]?\s*[A-Z0-9_\-/]{4,24}/gi, ' ')
    .replace(/\bGSTIN\s*[:#\-]?\s*[A-Z0-9]{15}/gi, ' ');
  const numeric = stripped.match(/\b(\d{12,16})\b/);
  if (numeric) return numeric[1];

  return '-';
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
  customCouriers: CustomCourier[] = [],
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
      const courier = detectCourier(text, customCouriers);
      const awb = detectAwb(text);
      const { sku, qty, size } = detectSkuAndQty(text);
      labels.push({
        fileIndex: fi,
        fileName: files[fi].name,
        pageIndex: pi,
        courier,
        awb,
        sku,
        qty,
        size,
        rawText: text.slice(0, 1200),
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

  // Multi-up A4 Sheet: 4 Labels (2x2 — saves 75% paper) or 6 Labels (2x3 — saves 83% paper)
  const A4_W = 595.28;
  const A4_H = 841.89;
  const cols = 2;
  const rows = layout === 'a4-6up' ? 3 : 2;
  const perSheet = cols * rows;
  const margin = layout === 'a4-6up' ? 12 : 16;
  const gap = layout === 'a4-6up' ? 10 : 12;
  const cellW = (A4_W - margin * 2 - gap * (cols - 1)) / cols;
  const cellH = (A4_H - margin * 2 - gap * (rows - 1)) / rows;

  const slots: { x: number; y: number }[] = [];
  for (let r = 0; r < rows; r++) {
    const y = A4_H - margin - cellH * (r + 1) - gap * r;
    for (let c = 0; c < cols; c++) {
      const x = margin + (cellW + gap) * c;
      slots.push({ x, y });
    }
  }

  for (let i = 0; i < ordered.length; i += perSheet) {
    const batch = ordered.slice(i, i + perSheet);
    const sheet = outDoc.addPage([A4_W, A4_H]);

    // Subtle vertical cut guide down the middle
    const midX = A4_W / 2;
    sheet.drawLine({
      start: { x: midX, y: margin },
      end: { x: midX, y: A4_H - margin },
      thickness: 0.5,
      color: rgb(0.82, 0.84, 0.88),
      dashArray: [4, 4],
    });

    // Subtle horizontal cut guides between rows
    for (let r = 1; r < rows; r++) {
      const lineY = A4_H - margin - cellH * r - gap * (r - 0.5);
      sheet.drawLine({
        start: { x: margin, y: lineY },
        end: { x: A4_W - margin, y: lineY },
        thickness: 0.5,
        color: rgb(0.82, 0.84, 0.88),
        dashArray: [4, 4],
      });
    }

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

/** Renders the first output sheet (1, 4, or 6 labels) to a PNG data URL for instant pre-print preview. */
export async function renderPreviewSheetDataUrl(
  buffers: ArrayBuffer[],
  labels: ParsedLabel[],
  mode: SortMode,
  thermalCrop: boolean,
  layout: PageLayout,
): Promise<string> {
  if (!buffers.length || !labels.length) return '';
  const srcDocs = await Promise.all(buffers.map((b) => PDFDocument.load(b)));
  const ordered = sortLabels(labels, mode);
  const count = layout === 'a4-6up' ? 6 : layout === 'a4-4up' ? 4 : 1;
  const pdfBytes = await buildPdfFromOrdered(srcDocs, ordered.slice(0, count), thermalCrop, layout);

  const pdfjs = await import('pdfjs-dist');
  if (!pdfjs.GlobalWorkerOptions.workerSrc) {
    pdfjs.GlobalWorkerOptions.workerSrc = new URL(
      'pdfjs-dist/build/pdf.worker.min.mjs',
      import.meta.url,
    ).toString();
  }
  const doc = await pdfjs.getDocument({ data: pdfBytes }).promise;
  const page = await doc.getPage(1);
  const viewport = page.getViewport({ scale: 1.35 });
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(viewport.width);
  canvas.height = Math.round(viewport.height);
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  await page.render({ canvasContext: ctx, viewport }).promise;
  return canvas.toDataURL('image/png');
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
    const suffix = layout === 'a4-6up' ? '_A4_6up' : layout === 'a4-4up' ? '_A4_4up' : '';
    zip.file(`${safeName}_${items.length}${suffix}.pdf`, bytes);
  }
  zip.file('Packing_Picklist_With_AWB.csv', picklistToCsv(summary, mode));
  zip.file('SKU_Summary.csv', skuSummaryToCsv(summary));
  return zip.generateAsync({ type: 'blob' });
}

export function picklistToCsv(summary: LabelSummary, mode: SortMode = 'courier-sku'): string {
  const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
  const ordered = sortLabels(summary.labels, mode);
  const rows = [
    ['#', 'AWB / Tracking No', 'SKU', 'Size', 'Qty', 'Courier', 'Source PDF', 'Page #'].map(esc).join(','),
    ...ordered.map((l, idx) =>
      [idx + 1, l.awb, l.sku, l.size, l.qty, l.courier, l.fileName, l.pageIndex + 1].map(esc).join(','),
    ),
  ];
  return rows.join('\n');
}

export function skuSummaryToCsv(summary: LabelSummary): string {
  const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
  const rows = [
    ['SKU', 'Labels', 'Total Qty', 'Couriers'].map(esc).join(','),
    ...summary.bySku.map((r) => [r.sku, r.labels, r.qty, r.couriers.join(' / ')].map(esc).join(',')),
  ];
  return rows.join('\n');
}
