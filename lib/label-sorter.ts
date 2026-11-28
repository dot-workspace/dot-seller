import { PDFDocument } from 'pdf-lib';

export type SortMode = 'courier-sku' | 'sku' | 'courier';

export interface ParsedLabel {
  fileIndex: number;
  fileName: string;
  pageIndex: number;
  courier: string;
  sku: string;
  qty: number;
  size: string;
}

export interface LabelSummary {
  totalLabels: number;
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

function detectSkuAndQty(text: string): { sku: string; qty: number; size: string } {
  // Meesho label table typically has: "SKU  Size  Qty  Color  Order No." followed by the row values
  const clean = text.replace(/\s+/g, ' ').trim();
  let sku = 'UNIDENTIFIED-SKU';
  let size = '-';
  let qty = 1;

  // Pattern 1: explicit "SKU" column header followed by values
  const tableMatch = clean.match(
    /SKU\s+(?:Size\s+)?Qty[\s\S]{0,80}?\b([A-Za-z0-9][A-Za-z0-9_\-./ ]{1,42}?)\s+(Free\s*Size|One\s*Size|XXS|XS|S|M|L|XL|XXL|2XL|3XL|4XL|5XL|\d{1,2}\s*(?:-\s*\d{1,2}\s*(?:Months|Years|Y|M)|cm|mm|in)?|-)\s+(\d{1,2})\b/i,
  );
  if (tableMatch) {
    sku = tableMatch[1].replace(/\b(?:Color|Order\s*No\.?)$/i, '').trim() || 'UNIDENTIFIED-SKU';
    size = tableMatch[2].trim();
    qty = Math.max(1, parseInt(tableMatch[3], 10) || 1);
    return { sku, qty, size };
  }

  // Pattern 2: "SKU: XYZ" or "SKU ID: XYZ"
  const kvMatch = clean.match(/\bSKU(?:\s*ID)?\s*[:\-]\s*([A-Za-z0-9][A-Za-z0-9_\-./]{1,40})/i);
  if (kvMatch) sku = kvMatch[1].trim();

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

  const courierMap = new Map<string, number>();
  const skuMap = new Map<string, { labels: number; qty: number; couriers: Set<string> }>();
  for (const l of labels) {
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
    buffers,
    summary: {
      totalLabels: labels.length,
      totalQty: labels.reduce((s, l) => s + l.qty, 0),
      byCourier,
      bySku,
      labels,
    },
  };
}

export async function buildSortedPdf(
  buffers: ArrayBuffer[],
  labels: ParsedLabel[],
  mode: SortMode,
  thermalCrop: boolean,
): Promise<Uint8Array> {
  const sorted = [...labels].sort((a, b) => {
    const ca = COURIER_PRIORITY[a.courier] ?? 50;
    const cb = COURIER_PRIORITY[b.courier] ?? 50;
    if (mode === 'courier') return ca - cb || a.pageIndex - b.pageIndex;
    if (mode === 'sku') return a.sku.localeCompare(b.sku) || ca - cb;
    return ca - cb || a.sku.localeCompare(b.sku) || a.pageIndex - b.pageIndex;
  });

  const srcDocs = await Promise.all(buffers.map((b) => PDFDocument.load(b)));
  const outDoc = await PDFDocument.create();

  for (const item of sorted) {
    const [copied] = await outDoc.copyPages(srcDocs[item.fileIndex], [item.pageIndex]);
    if (thermalCrop) {
      // Standard Meesho A4 label places the shipping label on the top ~53% of the page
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

export function picklistToCsv(summary: LabelSummary): string {
  const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
  const rows = [
    ['SKU', 'Labels', 'Total Qty', 'Couriers'].map(esc).join(','),
    ...summary.bySku.map((r) => [r.sku, r.labels, r.qty, r.couriers.join(' / ')].map(esc).join(',')),
  ];
  return rows.join('\n');
}
