'use client';

import { useState } from 'react';
import { rumEnabled } from '@/lib/rum';

type Props = { initialOutage: boolean; onChange: () => void };

/** Demo-only strip, kept apart from the dashboard a customer would see. */
export function SimulationControls({ initialOutage, onChange }: Props) {
  const [outage, setOutage] = useState(initialOutage);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  async function toggle() {
    setBusy(true);
    setFailed(false);
    try {
      const response = await fetch('/api/simulation', { method: outage ? 'DELETE' : 'POST' });
      if (!response.ok) throw new Error(`Simulation request failed with status ${response.status}`);
      setOutage(!outage);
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
            ? 'Analytics API is returning 503'
            : 'Analytics API is working'}
      </p>
      <p>Datadog: {rumEnabled ? 'configured' : 'not configured'}</p>
      <button type="button" onClick={toggle} disabled={busy}>
        {outage ? 'Restore the API' : 'Start API outage'}
      </button>
    </aside>
  );
}
