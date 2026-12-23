'use client';

import { useEffect, useState } from 'react';
import { Activity, CalendarDays, Download, Eye, MousePointer2, RefreshCw, UserRound, Users } from 'lucide-react';
import {
  trafficActions, trafficPages, trafficPresets, trafficRange, trafficToday,
  type TrafficBreakdown, type TrafficPeriodInsights, type TrafficReport,
} from '@/lib/traffic';

type Preset = keyof typeof trafficPresets;
const metrics = { visitors: 'Unique visitors', views: 'Page views', actions: 'Tool actions' } as const;
type Metric = keyof typeof metrics;
type Result = {
  report: TrafficReport;
  range: NonNullable<ReturnType<typeof trafficRange>>;
  current: TrafficPeriodInsights;
  previous: TrafficPeriodInsights;
  previousRange: { start: string; end: string };
};
const comparisonMetrics = {
  visitors: 'Unique visitors', visits: 'Visits', views: 'Page views', actions: 'Tool actions',
} as const;
const number = new Intl.NumberFormat('en-IN');
const percentage = new Intl.NumberFormat('en-IN', { style: 'percent', maximumFractionDigits: 1 });
const regionNames = new Intl.DisplayNames(['en'], { type: 'region' });

function breakdownLabel(label: string) {
  if (Object.hasOwn(trafficPages, label)) return trafficPages[label as keyof typeof trafficPages];
  if (Object.hasOwn(trafficActions, label)) return trafficActions[label as keyof typeof trafficActions];
  return /^[A-Z]{2}$/.test(label) ? regionNames.of(label) ?? label : label;
}

function Breakdown({ title, rows, unit }: { title: string; rows: TrafficBreakdown[]; unit: string }) {
  const maximum = rows[0]?.count ?? 1;
  return (
    <section className="a-card traffic-breakdown">
      <h3>{title}</h3>
      {rows.length === 0 ? <p className="traffic-muted">No {unit} in this range.</p> : (
        <ol aria-label={title}>
          {rows.map(({ label, count }) => (
            <li key={label}>
              <span>{breakdownLabel(label)}</span><strong aria-label={number.format(count) + ' ' + unit}>{number.format(count)}</strong>
              <div className="traffic-meter" aria-hidden="true"><i style={{ width: (count / maximum) * 100 + '%' }} /></div>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

function exportReport({ report, range, current, previous, previousRange }: Result) {
  const rows: (string | number)[][] = [
    ['Section', 'Label', 'Count', 'Page views', 'Tool actions'],
    ...([['Unique visitors', report.visitors], ['Guest visitors', report.guestVisitors],
      ['Signed-in visitors', report.signedInVisitors], ['Visits', report.visits],
      ['Page views', report.views], ['Tool actions', report.actions]] as const).map(([key, value]) => ['Summary', key, value]),
    ...report.trend.map(row => ['Unique visitors by time (IST)', row.label, row.visitors, row.views, row.actions]),
  ];
  rows.push(
    ['Comparison', 'Date range', range.start + ' to ' + range.end, previousRange.start + ' to ' + previousRange.end],
    ['Comparison', 'Metric', 'Current period', 'Previous period'],
    ...Object.entries(comparisonMetrics).map(([key, label]) => {
      const metric = key as keyof typeof comparisonMetrics;
      return ['Comparison', label, current[metric], previous[metric]];
    }),
    ['Funnel', 'Guest visitors', current.funnel.guests, previous.funnel.guests],
    ['Funnel', 'Guests who completed a tool', current.funnel.completed, previous.funnel.completed],
    ['Funnel', 'Attributed signups', current.funnel.signups, previous.funnel.signups],
    ['Tool attribution', 'Tool', 'Guest completers', 'Attributed signups'],
    ...current.funnel.tools.map(({ tool, completed, signups }) => ['Tool attribution', breakdownLabel(tool), completed, signups]),
  );
  const groups = ['pages', 'countries', 'locations', 'sources', 'devices', 'tools'] as const;
  for (const group of groups) {
    rows.push(...report[group].map(({ label, count }) => [group, breakdownLabel(label), count]));
  }
  const csv = rows.map(row => row.map(value => {
    const cell = String(value);
    const safe = /^[\s]*[=+\-@]/.test(cell) ? "'" + cell : cell;
    return '"' + safe.replaceAll('"', '""') + '"';
  }).join(',')).join('\r\n');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'dot-seller-traffic-' + range.start + '-to-' + range.end + '.csv';
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function TrafficConversion({ current, previous, previousRange }: Result) {
  const { funnel } = current;
  const stages = [
    { name: 'Guest visitors', count: funnel.guests, previous: previous.funnel.guests },
    { name: 'Completed a tool', count: funnel.completed, previous: previous.funnel.completed },
    { name: 'Signed up', count: funnel.signups, previous: previous.funnel.signups },
  ];
  const comparisons = [
    ...Object.entries(comparisonMetrics).map(([key, label]) => {
      const metric = key as keyof typeof comparisonMetrics;
      return { label, now: current[metric], before: previous[metric] };
    }),
    { label: 'Attributed signups', now: funnel.signups, before: previous.funnel.signups },
  ];
  const completedRate = funnel.completed ? percentage.format(funnel.signups / funnel.completed) : '—';
  return (
    <>
      <div className="traffic-conversion-grid">
        <section className="a-card traffic-funnel">
          <div className="traffic-heading">
            <div><h2>Guest signup funnel</h2><p>From a public page visit to a verified first-time Dot Seller signup.</p></div>
          </div>
          <ol>
            {stages.map(stage => (
              <li key={stage.name}>
                <div><span>{stage.name}</span><strong>{number.format(stage.count)}</strong></div>
                <div className="traffic-meter" aria-hidden="true"><i style={{ width: funnel.guests ? 100 * stage.count / funnel.guests + '%' : '0%' }} /></div>
                <small>Previous period {number.format(stage.previous)}</small>
              </li>
            ))}
          </ol>
          <p className="traffic-muted">Tool completion → signup rate <strong>{completedRate}</strong></p>
        </section>
        <section className="a-card traffic-comparison">
          <h2>Previous-period comparison</h2>
          <p className="traffic-muted">{previousRange.start} to {previousRange.end} · Same number of calendar days</p>
          <div className="traffic-comparison-scroll">
            <table className="admin-table">
              <thead><tr><th>Metric</th><th>Current</th><th>Previous</th><th>Change</th></tr></thead>
              <tbody>{comparisons.map(({ label, now, before }) => {
                const change = before ? (now - before) / before : 0;
                return <tr key={label}>
                  <th scope="row">{label}</th><td>{number.format(now)}</td><td>{number.format(before)}</td>
                  <td className={change > 0 ? 'traffic-up' : change < 0 ? 'traffic-down' : ''}>
                    {!before && now ? 'New' : (change > 0 ? '+' : '') + percentage.format(change)}
                  </td>
                </tr>;
              })}</tbody>
            </table>
          </div>
        </section>
      </div>
      <section className="a-card traffic-attribution">
        <h2>Which tools drive signups?</h2>
        <p className="traffic-muted">Signup credit goes to the last guest tool completed within seven days before signup. All three steps must occur in the selected period on the same browser.</p>
        {funnel.tools.length ? <div className="traffic-comparison-scroll">
          <table className="admin-table">
            <thead><tr><th>Tool</th><th>Guest completers</th><th>Attributed signups</th><th>Signup rate</th></tr></thead>
            <tbody>{funnel.tools.map(({ tool, completed, signups }) => (
              <tr key={tool}>
                <th scope="row">{breakdownLabel(tool)}</th><td>{number.format(completed)}</td>
                <td><strong>{number.format(signups)}</strong></td><td>{percentage.format(signups / completed)}</td>
              </tr>
            ))}</tbody>
          </table>
        </div> : <p className="traffic-muted">No guest tool completions in this period.</p>}
      </section>
    </>
  );
}

export default function TrafficAnalytics({ getHeaders }: { getHeaders: () => HeadersInit | undefined }) {
  const [preset, setPreset] = useState<Preset>('last7');
  const [start, setStart] = useState(trafficToday);
  const [end, setEnd] = useState(trafficToday);
  const [version, setVersion] = useState(0);
  const [metric, setMetric] = useState<Metric>('visitors');
  const [selected, setSelected] = useState<string>();
  const [result, setResult] = useState<Result>();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setResult(undefined);
    setSelected(undefined);
    setError('');
    if (!trafficRange(preset, start, end)) {
      setLoading(false);
      setError('Choose a valid range ending today or earlier, up to 10 years.');
      return;
    }
    setLoading(true);
    const abort = new AbortController();
    const query = new URLSearchParams({ preset, start, end });
    fetch('/api/admin/traffic?' + query, { headers: getHeaders(), cache: 'no-store', signal: abort.signal })
      .then(async response => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Traffic data could not be loaded.');
        if (!abort.signal.aborted) setResult(data);
      })
      .catch(cause => { if (!abort.signal.aborted) setError(cause.message); })
      .finally(() => { if (!abort.signal.aborted) setLoading(false); });
    return () => abort.abort();
  }, [preset, start, end, version, getHeaders]);

  const report = result?.report;
  const trendMax = Math.max(1, ...(report?.trend.map(row => row[metric]) ?? []));
  const selectedPoint = report?.trend.find(point => point.label === selected);
  const peak = report?.trend.reduce<TrafficReport['trend'][number] | undefined>(
    (highest, point) => point.views > (highest?.views ?? 0) ? point : highest, undefined,
  );
  const cards = report ? [
    { label: 'Unique visitors', value: report.visitors, icon: Users },
    { label: 'Guest visitors', value: report.guestVisitors, icon: UserRound },
    { label: 'Signed-in visitors', value: report.signedInVisitors, icon: UserRound },
    { label: 'Visits', value: report.visits, icon: Activity },
    { label: 'Page views', value: report.views, icon: Eye },
    { label: 'Tool actions', value: report.actions, icon: MousePointer2 },
  ] : [];
  return (
    <main className="page-pad traffic-page">
      <header className="admin-hero traffic-hero">
        <div><h1>Traffic analytics</h1><p>See who visits Dot Seller, where they come from, and which tools they use.</p></div>
        <span className="hero-meta"><CalendarDays size={16} /> India Standard Time</span>
      </header>
      <div className="a-card traffic-toolbar">
        <div className="traffic-period">{result ? <><strong>{result.range.start} to {result.range.end}</strong><span>Inclusive date range</span></> : <strong>Reporting period</strong>}</div>
        <div className="traffic-controls">
          <label>Period <select value={preset} onChange={event => setPreset(event.target.value as Preset)}>
            {Object.entries(trafficPresets).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select></label>
          {preset === 'custom' && <>
            <label>From <input type="date" value={start} max={trafficToday()} onChange={event => setStart(event.target.value)} /></label>
            <label>To <input type="date" value={end} min={start} max={trafficToday()} onChange={event => setEnd(event.target.value)} /></label>
          </>}
          <button type="button" className="a-btn" disabled={loading} onClick={() => setVersion(value => value + 1)}><RefreshCw size={14} /> Refresh</button>
          <button type="button" className="a-btn" disabled={!result || loading} onClick={() => result && exportReport(result)}><Download size={14} /> CSV</button>
        </div>
      </div>
      {loading && <p className="a-card" role="status">Loading traffic…</p>}
      {error && <p className="a-card" role="alert">{error}</p>}
      {result && report && <>
        <div className="traffic-kpis">
          {cards.map(({ label, value, icon: Icon }) => (
            <div className="a-card traffic-stat" key={label}>
              <Icon size={17} aria-hidden="true" /><span>{label}</span><strong>{number.format(value)}</strong>
            </div>
          ))}
        </div>
        {report.visitors === 0 && <p className="a-card" role="status">No tracked traffic in this period. Collection starts when the updated public site goes live.</p>}
        <div className="traffic-analysis">
        <section className="a-card traffic-trend">
          <div className="traffic-heading">
            <div><h2>Traffic over time</h2><p>{result.range.bucket === 'hour' ? 'Hourly' : result.range.bucket === 'day' ? 'Daily' : 'Monthly'} totals</p></div>
            <label>Metric <select value={metric} onChange={event => setMetric(event.target.value as Metric)}>
              {Object.entries(metrics).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select></label>
          </div>
          <div className="traffic-chart-scroll">
            <div className="traffic-chart" style={{ minWidth: Math.max(300, report.trend.length * 10) }}>
              <span className="traffic-axis-top">{number.format(trendMax)}</span>
              <div className="traffic-bars" aria-label={metrics[metric] + ' over time'}>
                {report.trend.map(point => (
                  <button type="button" key={point.label} aria-pressed={selected === point.label}
                    aria-label={point.label + ', ' + number.format(point[metric]) + ' ' + metrics[metric].toLowerCase()}
                    title={point.label + ' · ' + number.format(point[metric])}
                    onMouseEnter={() => setSelected(point.label)} onFocus={() => setSelected(point.label)}
                    onClick={() => setSelected(point.label)}>
                    <span style={{ height: point[metric] / trendMax * 100 + '%' }} />
                  </button>
                ))}
              </div>
              <div className="traffic-axis"><span>{report.trend[0]?.label}</span><span>{report.trend.at(-1)?.label}</span></div>
            </div>
          </div>
          <p className="traffic-muted traffic-point">{selectedPoint
            ? selectedPoint.label + ' · ' + number.format(selectedPoint.visitors) + ' visitors · ' + number.format(selectedPoint.views) + ' page views · ' + number.format(selectedPoint.actions) + ' tool actions'
            : 'Hover, focus or tap a bar for its totals.'}</p>
        </section>
        <aside className="a-card traffic-insights">
          <h2>Period insights</h2>
          <dl>
            <div><dt>Guest share</dt><dd>{report.visitors ? percentage.format(report.guestVisitors / report.visitors) : '—'}</dd></div>
            <div><dt>Page views per visit</dt><dd>{report.visits ? (report.views / report.visits).toFixed(1) : '—'}</dd></div>
            <div><dt>Busiest {result.range.bucket}</dt><dd>{peak ? <><strong>{number.format(peak.views)} views</strong><small>{peak.label}</small></> : '—'}</dd></div>
          </dl>
        </aside>
        </div>
        <TrafficConversion {...result} />
        <div className="traffic-grid">
          <Breakdown title="Popular pages" rows={report.pages} unit="page views" />
          <Breakdown title="Traffic sources" rows={report.sources} unit="page views" />
          <Breakdown title="Completed tool actions" rows={report.tools} unit="actions" />
          <Breakdown title="Countries" rows={report.countries} unit="page views" />
          <Breakdown title="Top cities" rows={report.locations} unit="page views" />
          <Breakdown title="Devices" rows={report.devices} unit="page views" />
        </div>
        <p className="traffic-muted">Visitors are counted per browser. A new visit starts after 30 minutes without a tracked event. Guest visitors had no signed-in events during the selected period.</p>
      </>}
    </main>
  );
}
