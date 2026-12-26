'use client';

import { useEffect, useState } from 'react';
import { RANGES, REGIONS, type Analytics, type Range, type Region } from '@/lib/analytics';
import { AnalyticsApiError, fetchAnalytics } from '@/lib/client';
import { formatMoney, formatNumber, formatPercent } from '@/lib/format';
import { reportError } from '@/lib/rum';
import { SimulationControls } from './SimulationControls';
import { VisitorsChart } from './VisitorsChart';

type State =
  | { status: 'loading'; data?: Analytics }
  | { status: 'ready'; data: Analytics }
  | { status: 'error'; errorId: string };

export function Dashboard({ initialOutage }: { initialOutage: boolean }) {
  const [range, setRange] = useState<Range>(30);
  const [region, setRegion] = useState<Region>('all');
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<State>({ status: 'loading' });

  useEffect(() => {
    const controller = new AbortController();
    // Keep the previous figures on screen while new ones load.
    setState((prev) => ({ status: 'loading', data: 'data' in prev ? prev.data : undefined }));

    fetchAnalytics(range, region, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setState({ status: 'ready', data });
      })
      .catch((cause: unknown) => {
        if (controller.signal.aborted) return;
        const error = cause instanceof Error ? cause : new Error(String(cause));
        const api = error instanceof AnalyticsApiError ? error : undefined;
        const errorId = api?.errorId ?? crypto.randomUUID();
        reportError(error, {
          error_id: errorId,
          // 0 means no response arrived, for example when the network is down.
          http_status: api?.status ?? 0,
          endpoint: '/api/analytics',
        });
        setState({ status: 'error', errorId });
      });

    return () => controller.abort();
  }, [range, region, attempt]);

  const reload = () => setAttempt((n) => n + 1);

  return (
    <>
      <SimulationControls initialOutage={initialOutage} onChange={reload} />
      <main>
        <header className="page-header">
          <h1>Store analytics</h1>
          <div className="filters">
            <label>
              Period
              <select value={range} onChange={(e) => setRange(Number(e.target.value) as Range)}>
                {RANGES.map((r) => (
                  <option key={r} value={r}>
                    Last {r} days
                  </option>
                ))}
              </select>
            </label>
            <label>
              Region
              <select value={region} onChange={(e) => setRegion(e.target.value as Region)}>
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

function Content({ state, onRetry }: { state: State; onRetry: () => void }) {
  if (state.status === 'error') {
    return (
      <section className="card message" role="alert">
        <h2>We couldn’t load your analytics</h2>
        <p>Try again in a few minutes.</p>
        <button type="button" onClick={onRetry}>
          Try again
        </button>
        <p className="reference">
          Error reference <code data-testid="error-id">{state.errorId}</code>
        </p>
      </section>
    );
  }

  if (!state.data) {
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

  const { totals, days, channels } = state.data;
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
