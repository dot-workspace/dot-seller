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

function pickKey(headers: string[], patterns: RegExp[]): string | null {
  for (const p of patterns) {
    const hit = headers.find((h) => p.test(h));
    if (hit) return hit;
  }
  return null;
}

export async function parseMeeshoExcel(file: File): Promise<RawOrderRow[]> {
  const buf = await file.arrayBuffer();
  const wb = XLSX.read(buf, { type: 'array' });

  // Prefer a sheet named "Order Payments" if present (standard Meesho export)
  const sheetName =
    wb.SheetNames.find((n) => /order\s*payment|settlement|payment/i.test(n)) ?? wb.SheetNames[0];
  const sheet = wb.Sheets[sheetName];
  const json = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: '' });
  if (!json.length) return [];

  const headers = Object.keys(json[0]);
  const skuKey = pickKey(headers, [/supplier\s*sku/i, /\bsku\b/i, /product\s*name/i, /catalog/i]);
  const statusKey = pickKey(headers, [/live\s*order\s*status/i, /order\s*status/i, /status/i]);
  const settleKey = pickKey(headers, [
    /final\s*settlement/i,
    /bank\s*settlement/i,
    /settlement\s*amount/i,
    /net\s*amount/i,
    /payout/i,
  ]);
  const orderKey = pickKey(headers, [/sub\s*order/i, /order\s*id/i, /order\s*no/i]);
  const shipKey = pickKey(headers, [/return\s*shipping/i, /shipping\s*charge/i, /recovery/i]);

  if (!skuKey || !settleKey) {
    throw new Error(
      `Could not find SKU or Settlement columns. Found columns: ${headers.slice(0, 8).join(', ')}`,
    );
  }

  return json
    .map((row, i) => ({
      orderId: orderKey ? String(row[orderKey] ?? `ROW-${i + 1}`) : `ROW-${i + 1}`,
      sku: String(row[skuKey] ?? '').trim() || 'UNKNOWN-SKU',
      status: statusKey ? classifyStatus(String(row[statusKey] ?? '')) : 'delivered',
      settlement: num(row[settleKey]),
      shippingPenalty: shipKey ? Math.abs(num(row[shipKey])) : 0,
    }))
    .filter((r) => r.sku !== 'UNKNOWN-SKU' || r.settlement !== 0);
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
