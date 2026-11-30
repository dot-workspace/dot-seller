'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, Download, Sparkles, Upload } from 'lucide-react';
import {
  buildProfitReport,
  getSampleMeeshoData,
  parseMeeshoExcel,
  SettlementMappingRequired,
  type SettlementColumns,
  profitReportToCsv,
  type RawOrderRow,
} from '@/lib/profit-analyzer';

type ProfitAccess = { pro: boolean; costs: Record<string, number> };
const starterAccess: ProfitAccess = { pro: false, costs: {} };

const inr = (n: number) =>
  `${n < 0 ? '-' : ''}₹${Math.abs(Math.round(n)).toLocaleString('en-IN')}`;

export default function ProfitAnalyzerTab({ accessToken, onContextChange }: {
  accessToken?: string;
  onContextChange: (summaryText: string) => void;
}) {
  const [access, setAccess] = useState<ProfitAccess>(starterAccess);
  const [planError, setPlanError] = useState(false);
  const requestVersion = useRef(0);
  const refresh = useCallback(async () => {
    if (!accessToken) return false;
    const version = ++requestVersion.current;
    try {
      const response = await fetch('/api/seller/profit', {
        headers: { Authorization: `Bearer ${accessToken}` }, cache: 'no-store',
      });
      if (!response.ok) throw new Error('Plan check failed');
      const result: ProfitAccess = await response.json();
      if (version === requestVersion.current) {
        setAccess(result);
        setPlanError(false);
      }
      return result.pro;
    } catch {
      if (version === requestVersion.current) {
        setAccess(starterAccess);
        setPlanError(true);
      }
      return false;
    }
  }, [accessToken]);

  useEffect(() => {
    if (!accessToken) return;
    void refresh();
    const timer = window.setInterval(() => void refresh(), 10000);
    const focus = () => void refresh();
    window.addEventListener('focus', focus);
    return () => {
      requestVersion.current++;
      window.clearInterval(timer);
      window.removeEventListener('focus', focus);
    };
  }, [accessToken, refresh]);

  async function saveCost(sku: string, cost: number) {
    const response = await fetch('/api/seller/profit', {
      method: 'POST',
      headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ sku, cost }),
    });
    if (response.status === 403) setAccess(starterAccess);
    if (!response.ok) throw new Error('SKU cost could not be synced.');
    await refresh();
  }

  return (
    <Analyzer
      key={access.pro ? 'pro' : 'starter'}
      access={access}
      planError={planError}
      verifyPro={refresh}
      saveCost={saveCost}
      onContextChange={onContextChange}
    />
  );
}

function Analyzer({ access, planError, verifyPro, saveCost, onContextChange }: {
  access: ProfitAccess;
  planError: boolean;
  verifyPro: () => Promise<boolean>;
  saveCost: (sku: string, cost: number) => Promise<void>;
  onContextChange: (summaryText: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [drag, setDrag] = useState(false);
  const [rows, setRows] = useState<RawOrderRow[]>([]);
  const [sourceName, setSourceName] = useState('');
  const [sampleCosts, setSampleCosts] = useState<Record<string, number>>({});
  const [sample, setSample] = useState(true);
  const costs = sample ? sampleCosts : access.costs;
  const [error, setError] = useState('');
  const [pending, setPending] = useState<{ file: File; headers: string[]; headerRow: number } | null>(null);
  const [columns, setColumns] = useState<SettlementColumns>({ sku: -1, settlement: -1 });
  const uploadId = useRef(0);

  async function updateCost(sku: string, value: string, input: HTMLInputElement) {
    const cost = Number(value);
    if (!value.trim() || !Number.isFinite(cost) || cost < 0 || cost > 10000000) {
      input.value = String(costs[sku] ?? 0);
      setError('Enter a valid unit cost.');
      return;
    }
    if (cost === (costs[sku] ?? 0)) return;
    if (sample) {
      setSampleCosts((previous) => ({ ...previous, [sku]: cost }));
      return;
    }
    try {
      setError('');
      await saveCost(sku, cost);
    } catch (cause) {
      input.value = String(costs[sku] ?? 0);
      setError(cause instanceof Error ? cause.message : 'SKU cost could not be synced.');
    }
  }

  const report = useMemo(() => (rows.length ? buildProfitReport(rows, costs) : null), [rows, costs]);

  useEffect(() => {
    if (!report) return;
    const losers = report.skus
      .filter((s) => s.netProfit < 0)
      .map((s) => `${s.sku}: ${inr(s.netProfit)} (${s.rtoPct.toFixed(0)}% RTO/Return)`)
      .join('; ');
    onContextChange(
      `Tab: Profit & RTO Analyzer (${sourceName}) | Orders: ${report.totalOrders} | Delivered: ${report.delivered} | RTO+Returns: ${report.rtoPct.toFixed(1)}% | Settlement: ${inr(report.totalSettlement)} | Net Profit: ${inr(report.netProfit)} | Loss-making SKUs: ${losers || 'None'}`,
    );
  }, [report, sourceName, onContextChange]);

  async function handleFile(file: File | undefined, mapping?: SettlementColumns & { headerRow: number }) {
    if (!file || !access.pro) return;
    const id = ++uploadId.current;
    setError('');
    setPending(null);
    setRows([]);
    setSourceName('');
    if (inputRef.current) inputRef.current.value = '';
    try {
      if (!await verifyPro() || id !== uploadId.current) return;
      const parsed = await parseMeeshoExcel(file, mapping);
      if (id !== uploadId.current) return;
      if (!parsed.length) throw new Error('No order rows found in this file.');
      setSample(false);
      setRows(parsed);
      setSourceName(file.name);
    } catch (e) {
      if (id !== uploadId.current) return;
      if (e instanceof SettlementMappingRequired && e.headers.filter(Boolean).length >= 2) {
        setPending({ file, headers: e.headers, headerRow: e.headerRow });
        setColumns(e.suggested);
      } else {
        setError(e instanceof Error ? e.message : 'Failed to read Excel file.');
      }
    }
  }

  function loadSample() {
    uploadId.current++;
    setPending(null);
    setError('');
    const sample = getSampleMeeshoData();
    setRows(sample.rows);
    setSourceName(`Sample Meesho Settlement (${sample.rows.length} Orders)`);
    setSample(true);
    setSampleCosts((prev) => ({ ...sample.defaultCosts, ...prev }));
  }

  function exportCsv() {
    if (!report) return;
    const csv = profitReportToCsv(report);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dot-seller-profit-report-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <div className="stack">
      <div className="hero-bar">
        <div>
          <h1>Meesho Payment, RTO & Profit Analyzer</h1>
          <p>{access.pro ? 'Analyze your Meesho settlement file and sync unit costs across devices.' : 'Try the sample report. Real Excel analysis and cloud SKU costs require Seller Pro.'}</p>
          {planError && <p role="status">Could not verify your plan. Sample preview is available.</p>}
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" className="btn" onClick={loadSample}>
            <Sparkles size={15} /> Try Sample Data
          </button>
          {report && !sample && (
            <button type="button" className="btn primary" onClick={exportCsv}>
              <Download size={15} /> Export Profit CSV
            </button>
          )}
        </div>
      </div>

      <div className="card">
        {access.pro && <div
          className={`dropzone${drag ? ' drag' : ''}`}
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
          onDragLeave={() => setDrag(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDrag(false);
            handleFile(e.dataTransfer.files?.[0]);
          }}
        >
          <input
            ref={inputRef}
            type="file"
            accept=".xlsx,.xls,.csv"
            onChange={(e) => {
              void handleFile(e.target.files?.[0]);
            }}
          />
          <Upload size={26} color="#2563eb" />
          <strong>
            {sourceName ? `Loaded: ${sourceName} (click to upload another file)` : 'Upload Meesho Payment Excel (.xlsx / .csv)'}
          </strong>
          <span>Excel analysis stays in your browser. SKU unit costs sync when you leave an edited field.</span>
        </div>}
        {access.pro && pending && (
          <form
            className="stack"
            onSubmit={(event) => {
              event.preventDefault();
              void handleFile(pending.file, { ...columns, headerRow: pending.headerRow });
            }}
          >
            <p>Choose the columns in {pending.file.name}.</p>
            {(['sku', 'settlement'] as const).map((field) => (
              <label key={field}>
                {field === 'sku' ? 'SKU' : 'Settlement'}
                <select
                  value={columns[field]}
                  onChange={(event) => {
                    const index = Number(event.target.value);
                    setColumns((previous) => ({ ...previous, [field]: index }));
                  }}
                >
                  <option value={-1}>Select a column</option>
                  {pending.headers.map((heading, index) =>
                    heading ? <option key={index} value={index}>{index + 1}. {heading}</option> : null,
                  )}
                </select>
              </label>
            ))}
            <button
              type="submit"
              className="btn primary"
              disabled={columns.sku < 0 || columns.settlement < 0 || columns.sku === columns.settlement}
            >
              Analyze with selected columns
            </button>
          </form>
        )}
        {error && <div className="error-box" style={{ marginTop: 12 }}>{error}</div>}
      </div>

      {report && (
        <>
          {report.lossMakingSkus > 0 && (
            <div className="error-box" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <AlertTriangle size={17} />
              <span>
                <strong>{report.lossMakingSkus} SKU(s) are losing money</strong> after RTO & customer return penalties. Review the red rows below or ask Dobal AI for action steps.
              </span>
            </div>
          )}

          <div className="grid-4">
            <div className="kpi">
              <div className="kpi-label">Total Orders</div>
              <div className="kpi-val">{report.totalOrders}</div>
              <div className="kpi-sub">Delivered: {report.delivered}</div>
            </div>
            <div className={`kpi ${report.rtoPct > 25 ? 'bad' : ''}`}>
              <div className="kpi-label">RTO + Return Rate</div>
              <div className="kpi-val">{report.rtoPct.toFixed(1)}%</div>
              <div className="kpi-sub">RTO: {report.rto} · Returns: {report.customerReturn}</div>
            </div>
            <div className="kpi">
              <div className="kpi-label">Bank Settlement</div>
              <div className="kpi-val">{inr(report.totalSettlement)}</div>
              <div className="kpi-sub">Product cost (COGS): {inr(report.totalCogs)}</div>
            </div>
            <div className={`kpi ${report.netProfit >= 0 ? 'good' : 'bad'}`}>
              <div className="kpi-label">True Net Profit</div>
              <div className="kpi-val">{inr(report.netProfit)}</div>
              <div className="kpi-sub">Avg {inr(report.netProfit / Math.max(1, report.totalOrders))}/order</div>
            </div>
          </div>

          <div className="card table-scroll">
            <h3 style={{ margin: '0 0 12px', fontSize: 15 }}>SKU-Wise Profit & Loss (worst losses on top)</h3>
            <table>
              <thead>
                <tr>
                  <th>SKU</th>
                  <th className="num">Orders</th>
                  <th className="num">Delivered</th>
                  <th className="num">RTO / Ret</th>
                  <th className="num">Return %</th>
                  <th className="num">Settlement</th>
                  <th className="num">Your Cost (₹)</th>
                  <th className="num">Net Profit</th>
                </tr>
              </thead>
              <tbody>
                {report.skus.map((s) => (
                  <tr key={s.sku}>
                    <td>
                      <strong>{s.sku}</strong>
                      {s.netProfit < 0 && <span className="pill bad" style={{ marginLeft: 8 }}>Loss</span>}
                    </td>
                    <td className="num">{s.orders}</td>
                    <td className="num">{s.delivered}</td>
                    <td className="num">{s.rto} / {s.customerReturn}</td>
                    <td className="num">
                      <span className={`pill ${s.rtoPct > 30 ? 'bad' : s.rtoPct > 18 ? 'warn' : 'good'}`}>
                        {s.rtoPct.toFixed(0)}%
                      </span>
                    </td>
                    <td className="num">{inr(s.settlement)}</td>
                    <td className="num">
                      <input
                        type="number"
                        min={0}
                        className="input"
                        style={{ width: 84, textAlign: 'right', padding: '5px 8px' }}
                        key={costs[s.sku] ?? 0}
                        aria-label={`Unit cost for ${s.sku}`}
                        defaultValue={costs[s.sku] ?? 0}
                        step="0.01"
                        onBlur={(e) => void updateCost(s.sku, e.currentTarget.value, e.currentTarget)}
                      />
                    </td>
                    <td className="num" style={{ fontWeight: 700, color: s.netProfit >= 0 ? 'var(--good)' : 'var(--bad)' }}>
                      {inr(s.netProfit)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
