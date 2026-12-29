import { useEffect, useId, useRef, useState } from 'react';

import { VisitorsChart } from '@/components/VisitorsChart';
import { getAnalytics, RANGES, REGIONS, type Range, type Region } from '@/lib/analytics';
import { formatMoney, formatNumber, formatPercent } from '@/lib/format';

import './store.css';
import { getTopProducts } from './topProducts';

/** Top Products is highlighted and scrolled to when it appears. */
type Props = { hasTopProducts: boolean };

/** The sample app's dashboard, with its chart and generated data, but no server. */
export function StoreDashboard({ hasTopProducts }: Props) {
    const [range, setRange] = useState<Range>(30);
    const [region, setRegion] = useState<Region>('all');
    const store = useRef<HTMLElement>(null);
    const titleId = useId();

    useEffect(() => {
        // On phones the dashboard doesn't scroll by itself, so the page stays where it is.
        if (hasTopProducts) store.current?.scrollTo({ top: store.current.scrollHeight });
    }, [hasTopProducts]);

    const { totals, days, channels } = getAnalytics(range, region);

    return (
        <section className="store" ref={store} aria-labelledby={titleId} tabIndex={0}>
            <header className="store-header">
                <h2 id={titleId}>Store analytics</h2>
                <div className="filters">
                    <label>
                        Period
                        <select
                            value={range}
                            onChange={(e) => setRange(Number(e.target.value) as Range)}
                        >
                            {RANGES.map((days) => (
                                <option key={days} value={days}>
                                    Last {days} days
                                </option>
                            ))}
                        </select>
                    </label>
                    <label>
                        Region
                        <select
                            value={region}
                            onChange={(e) => setRegion(e.target.value as Region)}
                        >
                            {REGIONS.map(({ id, label }) => (
                                <option key={id} value={id}>
                                    {label}
                                </option>
                            ))}
                        </select>
                    </label>
                </div>
            </header>

            {days.length === 0 ? (
                <div className="card">
                    <h2>No visits in this region yet</h2>
                    <p>Choose another region to see its analytics.</p>
                </div>
            ) : (
                <>
                    <dl className="tiles">
                        <Tile label="Visitors" value={formatNumber(totals.visitors)} />
                        <Tile label="Orders" value={formatNumber(totals.orders)} />
                        <Tile
                            label="Conversion rate"
                            value={formatPercent(totals.orders / totals.visitors)}
                        />
                        <Tile label="Revenue" value={formatMoney(totals.revenue)} />
                    </dl>
                    <VisitorsChart days={days} />
                    <Table
                        title="Channels"
                        columns={['Channel', 'Visitors', 'Orders', 'Conversion rate']}
                        rows={channels.map((c) => [
                            c.name,
                            formatNumber(c.visitors),
                            formatNumber(c.orders),
                            formatPercent(c.orders / c.visitors),
                        ])}
                    />
                    {hasTopProducts && (
                        <Table
                            title="Top Products"
                            isHighlighted
                            columns={['Product', 'Orders', 'Revenue']}
                            rows={getTopProducts(range, region).map((p) => [
                                p.name,
                                formatNumber(p.orders),
                                formatMoney(p.revenue),
                            ])}
                        />
                    )}
                </>
            )}
        </section>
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

type TableProps = {
    title: string;
    columns: string[];
    /** The first cell of each row names it. */
    rows: string[][];
    isHighlighted?: boolean;
};

function Table({ title, columns, rows, isHighlighted }: TableProps) {
    const id = useId();
    return (
        <section className={isHighlighted ? 'card card-new' : 'card'} aria-labelledby={id}>
            <h2 id={id}>{title}</h2>
            <div className="table-scroll" tabIndex={0} role="region" aria-label={`${title} data`}>
                <table>
                    <thead>
                        <tr>
                            {columns.map((column) => (
                                <th key={column} scope="col">
                                    {column}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {rows.map(([name, ...cells]) => (
                            <tr key={name}>
                                <th scope="row">{name}</th>
                                {cells.map((cell, i) => (
                                    <td key={columns[i + 1]}>{cell}</td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </section>
    );
}
