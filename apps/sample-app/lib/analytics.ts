export const RANGES = [7, 30, 90] as const;
export type Range = (typeof RANGES)[number];

export const REGIONS = [
  { id: 'all', label: 'All regions' },
  { id: 'na', label: 'North America' },
  { id: 'eu', label: 'Europe' },
  { id: 'latam', label: 'Latin America' },
] as const;
export type Region = (typeof REGIONS)[number]['id'];

export type Day = { date: string; visitors: number; orders: number; revenue: number };
export type Channel = { name: string; visitors: number; orders: number };
export type Analytics = {
  totals: { visitors: number; orders: number; revenue: number };
  days: Day[];
  channels: Channel[];
};

/** Body of a failed analytics response. */
export type ApiErrorBody = { error: { code: string; message: string; errorId: string } };

export const OUTAGE_COOKIE = 'sample_app_outage';

// Latin America has no data on purpose, so the empty state is reachable through normal use.
const REGION_VISITORS: Record<Exclude<Region, 'all'>, number> = { na: 2400, eu: 1500, latam: 0 };
const CHANNELS = [
  { name: 'Organic search', share: 0.41, conversion: 0.031 },
  { name: 'Direct', share: 0.27, conversion: 0.042 },
  { name: 'Email', share: 0.18, conversion: 0.058 },
  { name: 'Paid social', share: 0.14, conversion: 0.019 },
];
const AVERAGE_ORDER = 64;
const DAY_MS = 86_400_000;

/** Repeatable value from 0 to 1, so the same day always shows the same numbers. */
function noise(seed: number): number {
  const x = Math.sin(seed * 12.9898) * 43758.5453;
  return x - Math.floor(x);
}

/** Generated demo data for the days up to and including yesterday (UTC). */
export function getAnalytics(range: Range, region: Region, now = Date.now()): Analytics {
  const base =
    region === 'all'
      ? Object.values(REGION_VISITORS).reduce((a, b) => a + b, 0)
      : REGION_VISITORS[region];
  if (base === 0) return { totals: { visitors: 0, orders: 0, revenue: 0 }, days: [], channels: [] };

  const today = Math.floor(now / DAY_MS);
  const days: Day[] = [];
  for (let day = today - range; day < today; day++) {
    const weekday = new Date(day * DAY_MS).getUTCDay();
    const weekend = weekday === 0 || weekday === 6 ? 0.74 : 1;
    const visitors = Math.round(base * weekend * (0.9 + noise(day) * 0.2));
    const orders = Math.round(visitors * (0.034 + noise(day + 0.5) * 0.006));
    days.push({
      date: new Date(day * DAY_MS).toISOString().slice(0, 10),
      visitors,
      orders,
      revenue: orders * AVERAGE_ORDER,
    });
  }

  const sum = (key: 'visitors' | 'orders' | 'revenue') => days.reduce((n, d) => n + d[key], 0);
  const totals = { visitors: sum('visitors'), orders: sum('orders'), revenue: sum('revenue') };

  // The last channel takes the remainder, so the table always adds up to the totals.
  const weight = CHANNELS.reduce((n, c) => n + c.share * c.conversion, 0);
  let visitorsLeft = totals.visitors;
  let ordersLeft = totals.orders;
  const channels = CHANNELS.map((c, i) => {
    const last = i === CHANNELS.length - 1;
    const visitors = last ? visitorsLeft : Math.round(totals.visitors * c.share);
    const orders = last ? ordersLeft : Math.round((totals.orders * c.share * c.conversion) / weight);
    visitorsLeft -= visitors;
    ordersLeft -= orders;
    return { name: c.name, visitors, orders };
  });

  return { totals, days, channels };
}
