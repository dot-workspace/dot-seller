import * as XLSX from 'xlsx';

export interface RawOrderRow {
  orderId: string;
  sku: string;
  status: 'delivered' | 'rto' | 'return' | 'other';
  settlement: number;
  shippingPenalty: number;
}

export interface SkuProfitRow {
  sku: string;
  orders: number;
  delivered: number;
  rto: number;
  customerReturn: number;
  rtoPct: number;
  settlement: number;
  unitCost: number;
  totalCogs: number;
  netProfit: number;
  marginPerOrder: number;
}

export interface ProfitReport {
  totalOrders: number;
  delivered: number;
  rto: number;
  customerReturn: number;
  rtoPct: number;
  totalSettlement: number;
  totalCogs: number;
  netProfit: number;
  lossMakingSkus: number;
  skus: SkuProfitRow[];
}

function num(v: unknown): number {
  if (typeof v === 'number' && Number.isFinite(v)) return v;
  const cleaned = String(v ?? '').replace(/[^0-9.\-]/g, '');
  const n = parseFloat(cleaned);
  return Number.isFinite(n) ? n : 0;
}

function classifyStatus(raw: string): RawOrderRow['status'] {
  const s = raw.toLowerCase();
  if (s.includes('rto')) return 'rto';
  if (s.includes('return') || s.includes('refund')) return 'return';
  if (s.includes('deliver') || s.includes('shipped') || s.includes('paid')) return 'delivered';
  return 'other';
}

function pickIndex(headers: string[], patterns: RegExp[]): number {
  for (const p of patterns) {
    const idx = headers.findIndex((h) => p.test(h));
    if (idx !== -1) return idx;
  }
  return -1;
}

const SKU_PATTERNS = [/supplier\s*sku/i, /\bsku\b/i, /product\s*name/i, /catalog/i];
const STATUS_PATTERNS = [/live\s*order\s*status/i, /order\s*status/i, /\bstatus\b/i];
const SETTLE_PATTERNS = [
  /final\s*settlement/i,
  /bank\s*settlement/i,
  /settlement\s*amount/i,
  /total\s*settlement/i,
  /net\s*amount/i,
  /payout/i,
];
const ORDER_PATTERNS = [/sub\s*order/i, /order\s*id/i, /order\s*no/i];
const SHIP_PATTERNS = [/return\s*shipping/i, /shipping\s*charge/i, /recovery/i];

export interface SettlementColumns {
  sku: number;
  settlement: number;
}

export class SettlementMappingRequired extends Error {
  readonly headers: string[];
  readonly headerRow: number;
  readonly suggested: SettlementColumns;

  constructor(headers: string[], headerRow: number, suggested: SettlementColumns) {
    super('Select the SKU and settlement columns to continue.');
    this.headers = headers;
    this.headerRow = headerRow;
    this.suggested = suggested;
  }
}

export async function parseMeeshoExcel(
  file: File,
  mapping?: SettlementColumns & { headerRow: number },
): Promise<RawOrderRow[]> {
  const buf = await file.arrayBuffer();
  const wb = XLSX.read(buf, { type: 'array' });

  // Prefer a sheet named "Order Payments" if present (standard Meesho export)
  const sheetName =
    wb.SheetNames.find((n) => /order\s*payment|settlement|payment/i.test(n)) ?? wb.SheetNames[0];
  const sheet = wb.Sheets[sheetName];
  const matrix = XLSX.utils.sheet_to_json<unknown[]>(sheet, { header: 1, defval: '' });
  if (!matrix.length) return [];

  // Scan top 15 rows to locate the real header row (Meesho sheets often have title/blank rows on row 1-2)
  let headerRowIdx = mapping?.headerRow ?? 0;
  let bestScore = -1;
  const scanLimit = Math.min(15, matrix.length);
  for (let r = 0; !mapping && r < scanLimit; r++) {
    const rowHeaders = (matrix[r] ?? []).map((cell) => String(cell ?? '').replace(/\s+/g, ' ').trim());
    const hasSku = pickIndex(rowHeaders, SKU_PATTERNS) !== -1;
    const hasSettle = pickIndex(rowHeaders, SETTLE_PATTERNS) !== -1;
    const hasStatus = pickIndex(rowHeaders, STATUS_PATTERNS) !== -1;
    const hasOrder = pickIndex(rowHeaders, ORDER_PATTERNS) !== -1;
    const score = (hasSku ? 3 : 0) + (hasSettle ? 3 : 0) + (hasStatus ? 1 : 0) + (hasOrder ? 1 : 0);
    if (score > bestScore) {
      bestScore = score;
      headerRowIdx = r;
    }
  }

  const headers = (matrix[headerRowIdx] ?? []).map((cell) => String(cell ?? '').replace(/\s+/g, ' ').trim());
  const skuIdx = mapping?.sku ?? pickIndex(headers, SKU_PATTERNS);
  const statusIdx = pickIndex(headers, STATUS_PATTERNS);
  const settleIdx = mapping?.settlement ?? pickIndex(headers, SETTLE_PATTERNS);
  const orderIdx = pickIndex(headers, ORDER_PATTERNS);
  const shipIdx = pickIndex(headers, SHIP_PATTERNS);

  if (!headers[skuIdx] || !headers[settleIdx] || skuIdx === settleIdx) {
    throw new SettlementMappingRequired(headers, headerRowIdx, { sku: skuIdx, settlement: settleIdx });
  }

  const dataRows = matrix.slice(headerRowIdx + 1);
  return dataRows
    .map((row, i) => {
      const cells = Array.isArray(row) ? row : [];
      const orderId = orderIdx !== -1 ? String(cells[orderIdx] ?? '').trim() || `ROW-${i + 1}` : `ROW-${i + 1}`;
      const sku = String(cells[skuIdx] ?? '').trim() || 'UNKNOWN-SKU';
      return {
        orderId,
        sku,
        status: statusIdx !== -1 ? classifyStatus(String(cells[statusIdx] ?? '')) : 'delivered',
        settlement: num(cells[settleIdx]),
        shippingPenalty: shipIdx !== -1 ? Math.abs(num(cells[shipIdx])) : 0,
      };
    })
    .filter((r) => {
      if (r.sku === 'UNKNOWN-SKU' && r.settlement === 0) return false;
      if (/^(grand\s*)?total\b/i.test(r.sku) || /^(grand\s*)?total\b/i.test(r.orderId)) return false;
      return true;
    });
}

export function buildProfitReport(
  rows: RawOrderRow[],
  costMap: Record<string, number>,
): ProfitReport {
  const bySku = new Map<string, RawOrderRow[]>();
  for (const r of rows) {
    const arr = bySku.get(r.sku) ?? [];
    arr.push(r);
    bySku.set(r.sku, arr);
  }

  const skus: SkuProfitRow[] = [];
  for (const [sku, list] of bySku.entries()) {
    const orders = list.length;
    const delivered = list.filter((x) => x.status === 'delivered').length;
    const rto = list.filter((x) => x.status === 'rto').length;
    const customerReturn = list.filter((x) => x.status === 'return').length;
    const settlement = list.reduce((s, x) => s + x.settlement, 0);
    const unitCost = Math.max(0, costMap[sku] ?? 0);
    // Product cost is incurred on delivered orders (RTO/returns come back to inventory, though damaged/shipping penalty hits settlement)
    const totalCogs = delivered * unitCost;
    const netProfit = settlement - totalCogs;
    skus.push({
      sku,
      orders,
      delivered,
      rto,
      customerReturn,
      rtoPct: orders ? ((rto + customerReturn) / orders) * 100 : 0,
      settlement,
      unitCost,
      totalCogs,
      netProfit,
      marginPerOrder: orders ? netProfit / orders : 0,
    });
  }

  // Sort worst losses first so sellers immediately spot bleeding SKUs
  skus.sort((a, b) => a.netProfit - b.netProfit);

  const totalOrders = rows.length;
  const delivered = rows.filter((x) => x.status === 'delivered').length;
  const rto = rows.filter((x) => x.status === 'rto').length;
  const customerReturn = rows.filter((x) => x.status === 'return').length;
  const totalSettlement = skus.reduce((s, x) => s + x.settlement, 0);
  const totalCogs = skus.reduce((s, x) => s + x.totalCogs, 0);
  const netProfit = totalSettlement - totalCogs;

  return {
    totalOrders,
    delivered,
    rto,
    customerReturn,
    rtoPct: totalOrders ? ((rto + customerReturn) / totalOrders) * 100 : 0,
    totalSettlement,
    totalCogs,
    netProfit,
    lossMakingSkus: skus.filter((x) => x.netProfit < 0).length,
    skus,
  };
}

export function profitReportToCsv(report: ProfitReport): string {
  const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
  const rows = [
    ['SKU', 'Orders', 'Delivered', 'RTO', 'Returns', 'Return %', 'Settlement (INR)', 'Unit Cost', 'Net Profit (INR)']
      .map(esc)
      .join(','),
    ...report.skus.map((s) =>
      [
        s.sku,
        s.orders,
        s.delivered,
        s.rto,
        s.customerReturn,
        s.rtoPct.toFixed(1),
        s.settlement.toFixed(0),
        s.unitCost,
        s.netProfit.toFixed(0),
      ]
        .map(esc)
        .join(','),
    ),
  ];
  return rows.join('\n');
}

/** Realistic Indian Meesho seller sample settlement data (120 orders across 6 SKUs). */
export function getSampleMeeshoData(): { rows: RawOrderRow[]; defaultCosts: Record<string, number> } {
  const spec = [
    { sku: 'MOTO-G54-SILICONE-BLK', del: 28, rto: 4, ret: 2, settleDel: 168, settleRet: -115, cost: 58 },
    { sku: 'REDMI-14C-MAGSAFE-CLR', del: 22, rto: 3, ret: 1, settleDel: 195, settleRet: -120, cost: 72 },
    { sku: 'KURTI-RAYON-ANARKALI-M', del: 12, rto: 9, ret: 7, settleDel: 340, settleRet: -165, cost: 235 },
    { sku: 'TWS-BUDS-PRO-WHITE', del: 8, rto: 7, ret: 5, settleDel: 290, settleRet: -155, cost: 210 },
    { sku: 'OPPO-A3-5G-CAMERA-GRD', del: 18, rto: 2, ret: 1, settleDel: 155, settleRet: -110, cost: 48 },
    { sku: 'VIVO-T4X-MATTE-NAVY', del: 14, rto: 2, ret: 1, settleDel: 172, settleRet: -112, cost: 55 },
  ];

  const rows: RawOrderRow[] = [];
  const defaultCosts: Record<string, number> = {};
  let seq = 1001;
  for (const s of spec) {
    defaultCosts[s.sku] = s.cost;
    for (let i = 0; i < s.del; i++) {
      rows.push({ orderId: `MSH-${seq++}`, sku: s.sku, status: 'delivered', settlement: s.settleDel, shippingPenalty: 0 });
    }
    for (let i = 0; i < s.rto; i++) {
      rows.push({ orderId: `MSH-${seq++}`, sku: s.sku, status: 'rto', settlement: 0, shippingPenalty: 0 });
    }
    for (let i = 0; i < s.ret; i++) {
      rows.push({ orderId: `MSH-${seq++}`, sku: s.sku, status: 'return', settlement: s.settleRet, shippingPenalty: Math.abs(s.settleRet) });
    }
  }
  return { rows, defaultCosts };
}
