'use client';

import { useState } from 'react';
import type { Outage } from '@/lib/analytics';
import { rumEnabled } from '@/lib/rum';

const STATUS: Record<Outage, string> = {
  analytics: 'Analytics API is returning 503',
  products: 'Top Products API is returning 503',
};

type Props = { initialOutage: Outage | null; onChange: () => void };

/** Demo-only strip, kept apart from the dashboard a customer would see. */
export function SimulationControls({ initialOutage, onChange }: Props) {
  const [outage, setOutage] = useState(initialOutage);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  async function change(next: Outage | null) {
    setBusy(true);
    setFailed(false);
    try {
      const response = await fetch(
        '/api/simulation',
        next
          ? {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ outage: next }),
            }
          : { method: 'DELETE' },
      );
      if (!response.ok) throw new Error(`Simulation request failed with status ${response.status}`);
      setOutage(next);
      onChange();
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <aside className="simulation" aria-label="Simulation controls">
      <p role="status">
        <strong>Simulation</strong>{' '}
        {failed
          ? 'Couldn’t change the simulation. Try again.'
          : outage
            ? STATUS[outage]
            : 'All APIs are working'}
      </p>
      <p>Datadog: {rumEnabled ? 'configured' : 'not configured'}</p>
      <div className="simulation-actions">
        {outage ? (
          <button type="button" onClick={() => change(null)} disabled={busy}>
            Restore the API
          </button>
        ) : (
          <>
            <button type="button" onClick={() => change('products')} disabled={busy}>
              Start product outage
            </button>
            <button type="button" onClick={() => change('analytics')} disabled={busy}>
              Start API outage
            </button>
          </>
        )}
      </div>
    </aside>
  );
}
