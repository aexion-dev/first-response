'use client';

import { formatMoney, formatNumber } from '@/lib/format';
import { useApiData, type Query } from '@/lib/useApiData';
import { ErrorMessage } from './ErrorMessage';

/** Loads separately, so a failure here leaves the rest of the dashboard working. */
export function TopProducts({ query }: { query: Query }) {
  const { state, reload } = useApiData('/api/top-products', query);

  return (
    <section className="card" aria-labelledby="products-title">
      <h2 id="products-title">Top Products</h2>
      {state.status === 'error' ? (
        <ErrorMessage
          title="We couldn’t load your Top Products"
          heading="h3"
          errorId={state.errorId}
          onRetry={reload}
        />
      ) : !state.last ? (
        <div role="status">
          <span className="visually-hidden">Loading Top Products</span>
          <div className="skeleton skeleton-table" aria-hidden="true" />
        </div>
      ) : (
        <div
          className={state.status === 'loading' ? 'table-scroll refreshing' : 'table-scroll'}
          aria-busy={state.status === 'loading'}
          tabIndex={0}
          role="region"
          aria-label="Top product data"
        >
          <table>
            <thead>
              <tr>
                <th scope="col">Product</th>
                <th scope="col">Orders</th>
                <th scope="col">Revenue</th>
              </tr>
            </thead>
            <tbody>
              {state.last.data.map((p) => (
                <tr key={p.name}>
                  <th scope="row">{p.name}</th>
                  <td>{formatNumber(p.orders)}</td>
                  <td>{formatMoney(p.revenue)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
