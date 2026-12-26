'use client';

import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { Day } from '@/lib/analytics';
import { formatDate, formatMoney, formatNumber } from '@/lib/format';

export function VisitorsChart({ days }: { days: Day[] }) {
  return (
    <section className="card" aria-labelledby="visitors-title">
      <h2 id="visitors-title">Daily visitors</h2>
      <div className="chart">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={days} margin={{ top: 8, right: 16, bottom: 0, left: 0 }}>
            <CartesianGrid vertical={false} stroke="var(--grid)" />
            <XAxis
              dataKey="date"
              tickFormatter={formatDate}
              minTickGap={48}
              tickLine={false}
              stroke="var(--grid)"
              tick={{ fill: 'var(--text-secondary)', fontSize: 12 }}
            />
            <YAxis
              tickFormatter={formatNumber}
              width={52}
              tickLine={false}
              axisLine={false}
              tick={{ fill: 'var(--text-secondary)', fontSize: 12 }}
            />
            <Tooltip
              isAnimationActive={false}
              cursor={{ stroke: 'var(--text-secondary)', strokeWidth: 1 }}
              content={({ active, payload }) => {
                const day = payload?.[0]?.payload as Day | undefined;
                if (!active || !day) return null;
                return (
                  <div className="tooltip">
                    <strong>{formatNumber(day.visitors)}</strong> visitors
                    <div>{formatDate(day.date)}</div>
                  </div>
                );
              }}
            />
            <Line
              dataKey="visitors"
              type="linear"
              stroke="var(--series-1)"
              strokeWidth={2}
              strokeLinejoin="round"
              strokeLinecap="round"
              dot={false}
              activeDot={{ r: 5, stroke: 'var(--surface)', strokeWidth: 2 }}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <details>
        <summary>View daily data as a table</summary>
        <div className="table-scroll table-tall" tabIndex={0} role="region" aria-label="Daily data">
          <table>
            <thead>
              <tr>
                <th scope="col">Date</th>
                <th scope="col">Visitors</th>
                <th scope="col">Orders</th>
                <th scope="col">Revenue</th>
              </tr>
            </thead>
            <tbody>
              {days.map((d) => (
                <tr key={d.date}>
                  <th scope="row">{formatDate(d.date)}</th>
                  <td>{formatNumber(d.visitors)}</td>
                  <td>{formatNumber(d.orders)}</td>
                  <td>{formatMoney(d.revenue)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </section>
  );
}
