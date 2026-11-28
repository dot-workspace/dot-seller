'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, Download, Sparkles, Upload } from 'lucide-react';
import {
  buildProfitReport,
  getSampleMeeshoData,
  parseMeeshoExcel,
  profitReportToCsv,
  type RawOrderRow,
} from '@/lib/profit-analyzer';

const COST_STORAGE_KEY = 'dot_seller:sku_costs:v1';

const inr = (n: number) =>
  `${n < 0 ? '-' : ''}₹${Math.abs(Math.round(n)).toLocaleString('en-IN')}`;

export default function ProfitAnalyzerTab({
  onContextChange,
}: {
  onContextChange: (summaryText: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [drag, setDrag] = useState(false);
  const [rows, setRows] = useState<RawOrderRow[]>([]);
  const [sourceName, setSourceName] = useState('');
  const [costs, setCosts] = useState<Record<string, number>>({});
  const [error, setError] = useState('');

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(COST_STORAGE_KEY);
      if (saved) setCosts(JSON.parse(saved));
    } catch {
      // ignore storage errors
    }
  }, []);

  function updateCost(sku: string, val: number) {
    setCosts((prev) => {
      const next = { ...prev, [sku]: Number.isFinite(val) && val >= 0 ? val : 0 };
      try {
        window.localStorage.setItem(COST_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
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

  async function handleFile(file: File | undefined) {
    if (!file) return;
    setError('');
    try {
      const parsed = await parseMeeshoExcel(file);
      if (!parsed.length) throw new Error('No order rows found in this file.');
      setRows(parsed);
      setSourceName(file.name);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to read Excel file.');
    } finally {
      if (inputRef.current) inputRef.current.value = '';
    }
  }

  function loadSample() {
    setError('');
    const sample = getSampleMeeshoData();
    setRows(sample.rows);
    setSourceName(`Sample Meesho Settlement (${sample.rows.length} Orders)`);
    setCosts((prev) => ({ ...sample.defaultCosts, ...prev }));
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
          <p>Upload your Meesho Payment/Settlement Excel to find SKU-wise net profit and catch loss-making high-RTO products.</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" className="btn" onClick={loadSample}>
            <Sparkles size={15} /> Try Sample Data
          </button>
          {report && (
            <button type="button" className="btn primary" onClick={exportCsv}>
              <Download size={15} /> Export Profit CSV
            </button>
          )}
        </div>
      </div>

      <div className="card">
        <div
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
          <span>100% browser-side analysis · Enter product cost once per SKU and it stays saved</span>
        </div>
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
                        value={costs[s.sku] ?? 0}
                        onChange={(e) => updateCost(s.sku, Number(e.target.value))}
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
