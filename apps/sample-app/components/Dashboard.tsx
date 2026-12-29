'use client';

import { useState } from 'react';
import { RANGES, REGIONS, type Analytics, type Outage, type Range, type Region } from '@/lib/analytics';
import { formatMoney, formatNumber, formatPercent } from '@/lib/format';
import { useApiData, type ApiState, type Query } from '@/lib/useApiData';
import { ErrorMessage } from './ErrorMessage';
import { SimulationControls } from './SimulationControls';
import { TopProducts } from './TopProducts';
import { VisitorsChart } from './VisitorsChart';

export function Dashboard({ initialOutage }: { initialOutage: Outage | null }) {
  const [query, setQuery] = useState<Query>({ range: 30, region: 'all' });
  const { state, reload } = useApiData('/api/analytics', query);

  return (
    <>
      <SimulationControls initialOutage={initialOutage} onChange={reload} />
      <main>
        <header className="page-header">
          <h1>Store analytics</h1>
          <div className="filters">
            <label>
              Period
              <select
                value={query.range}
                onChange={(e) => setQuery({ ...query, range: Number(e.target.value) as Range })}
              >
                {RANGES.map((r) => (
                  <option key={r} value={r}>
                    Last {r} days
                  </option>
                ))}
              </select>
            </label>
            <label>
              Region
              <select
                value={query.region}
                onChange={(e) => setQuery({ ...query, region: e.target.value as Region })}
              >
                {REGIONS.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </header>
        <Content state={state} onRetry={reload} />
      </main>
    </>
  );
}

function Content({ state, onRetry }: { state: ApiState<Analytics>; onRetry: () => void }) {
  if (state.status === 'error') {
    return (
      <section className="card">
        <ErrorMessage
          title="We couldn’t load your analytics"
          heading="h2"
          errorId={state.errorId}
          onRetry={onRetry}
        />
      </section>
    );
  }

  if (!state.last) {
    return (
      <div role="status">
        <span className="visually-hidden">Loading analytics</span>
        <div className="tiles" aria-hidden="true">
          {[0, 1, 2, 3].map((n) => (
            <div key={n} className="card skeleton skeleton-tile" />
          ))}
        </div>
        <div className="card skeleton skeleton-chart" aria-hidden="true" />
      </div>
    );
  }

  const { totals, days, channels } = state.last.data;
  const loading = state.status === 'loading';

  if (days.length === 0) {
    return (
      <section className="card message" aria-busy={loading}>
        <h2>No visits in this region yet</h2>
        <p>Choose another region to see its analytics.</p>
      </section>
    );
  }

  return (
    <div className={loading ? 'refreshing' : undefined} aria-busy={loading}>
      <dl className="tiles">
        <Tile label="Visitors" value={formatNumber(totals.visitors)} />
        <Tile label="Orders" value={formatNumber(totals.orders)} />
        <Tile label="Conversion rate" value={formatPercent(totals.orders / totals.visitors)} />
        <Tile label="Revenue" value={formatMoney(totals.revenue)} />
      </dl>
      <VisitorsChart days={days} />
      <section className="card" aria-labelledby="channels-title">
        <h2 id="channels-title">Channels</h2>
        <div className="table-scroll" tabIndex={0} role="region" aria-label="Channel data">
          <table>
            <thead>
              <tr>
                <th scope="col">Channel</th>
                <th scope="col">Visitors</th>
                <th scope="col">Orders</th>
                <th scope="col">Conversion rate</th>
              </tr>
            </thead>
            <tbody>
              {channels.map((c) => (
                <tr key={c.name}>
                  <th scope="row">{c.name}</th>
                  <td>{formatNumber(c.visitors)}</td>
                  <td>{formatNumber(c.orders)}</td>
                  <td>{formatPercent(c.orders / c.visitors)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <TopProducts query={state.last.query} />
    </div>
  );
}

function Tile({ label, value }: { label: string; value: string }) {
  return (
    <div className="card">
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}
