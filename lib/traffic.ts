export const trafficPages = {
  '/': 'Home',
  '/meesho-label-cropper': 'Label Cropper',
  '/meesho-6-labels-on-a4': '6 Labels on A4',
  '/meesho-courier-label-sorter': 'Courier Sorter',
  '/merge-meesho-label-pdf': 'Merge PDF',
  '/meesho-profit-calculator': 'Profit Calculator',
  '/workspace': 'Workspace',
  '/workspace/labels': 'Workspace · Label Sorter',
  '/workspace/merge': 'Workspace · Merge PDF',
  '/workspace/couriers': 'Workspace · Couriers',
  '/workspace/profit': 'Workspace · Profit Calculator',
  '/workspace/pro': 'Workspace · Pro Plans',
} as const;

export const trafficActions = {
  presence: 'Active presence',
  crop_pdf: 'Cropped labels',
  sort_pdf: 'Sorted PDF',
  courier_zip: 'Courier ZIP',
  merge_pdf: 'Merged PDFs',
  picklist: 'Exported picklist',
} as const;

export const trafficTimezone = 'Asia/Kolkata';
export const trafficPresets = {
  today: 'Today', yesterday: 'Yesterday', thisWeek: 'This Week', lastWeek: 'Last Week',
  last7: 'Last 7 Days', thisMonth: 'This Month', lastMonth: 'Last Month',
  last3: 'Last 3 Months', thisYear: 'This Year', lastYear: 'Last Year', custom: 'Custom Range',
} as const;

const dayMs = 86400000;
const isoDay = (date: Date) => date.toISOString().slice(0, 10);
const dateAt = (year: number, month: number, day = 1) => new Date(Date.UTC(year, month, day));
const shift = (date: Date, days: number) => new Date(date.getTime() + days * dayMs);
export const trafficToday = () => new Intl.DateTimeFormat('en-CA', { timeZone: trafficTimezone }).format(new Date());

export function trafficRange(preset: string, customStart?: string, customEnd?: string, todayKey = trafficToday()) {
  const today = new Date(todayKey + 'T00:00:00Z');
  const year = today.getUTCFullYear();
  const month = today.getUTCMonth();
  const monday = shift(today, -((today.getUTCDay() + 6) % 7));
  let start = today;
  let end = today;
  switch (preset) {
    case 'today': break;
    case 'yesterday': start = end = shift(today, -1); break;
    case 'thisWeek': start = monday; break;
    case 'lastWeek': start = shift(monday, -7); end = shift(monday, -1); break;
    case 'last7': start = shift(today, -6); break;
    case 'thisMonth': start = dateAt(year, month); break;
    case 'lastMonth': start = dateAt(year, month - 1); end = dateAt(year, month, 0); break;
    case 'last3': {
      const previousMonth = dateAt(year, month - 3);
      const day = Math.min(today.getUTCDate(), dateAt(year, month - 2, 0).getUTCDate());
      start = shift(previousMonth, day - 1);
      break;
    }
    case 'thisYear': start = dateAt(year, 0); break;
    case 'lastYear': start = dateAt(year - 1, 0); end = dateAt(year - 1, 11, 31); break;
    case 'custom': {
      if (![customStart, customEnd].every(value => value && /^\d{4}-\d{2}-\d{2}$/.test(value))) return null;
      start = new Date(customStart + 'T00:00:00Z');
      end = new Date(customEnd + 'T00:00:00Z');
      if (!Number.isFinite(+start) || !Number.isFinite(+end) || isoDay(start) !== customStart || isoDay(end) !== customEnd) return null;
      break;
    }
    default: return null;
  }
  const days = (+end - +start) / dayMs + 1;
  if (days < 1 || days > 3660 || end > today || start.getUTCFullYear() < 2000) return null;
  return { start: isoDay(start), end: isoDay(end), bucket: days === 1 ? 'hour' : days <= 92 ? 'day' : 'month' } as const;
}

export type TrafficBreakdown = { label: string; count: number };
export type TrafficReport = {
  visitors: number; guestVisitors: number; signedInVisitors: number; visits: number; views: number; actions: number;
  trend: { label: string; visitors: number; views: number; actions: number }[];
  pages: TrafficBreakdown[]; locations: TrafficBreakdown[]; countries: TrafficBreakdown[];
  sources: TrafficBreakdown[]; devices: TrafficBreakdown[]; tools: TrafficBreakdown[];
};

export function previousTrafficRange(range: { start: string; end: string }) {
  const start = new Date(range.start + 'T00:00:00Z');
  const end = new Date(range.end + 'T00:00:00Z');
  const days = (+end - +start) / dayMs + 1;
  return { start: isoDay(shift(start, -days)), end: isoDay(shift(start, -1)) };
}

export type TrafficPeriodInsights = {
  visitors: number; visits: number; views: number; actions: number;
  funnel: {
    guests: number; completed: number; signups: number;
    tools: { tool: string; completed: number; signups: number }[];
  };
};
