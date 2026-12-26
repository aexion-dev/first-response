import { useEffect, useState } from 'react';
import type { Range, Region } from './analytics';
import { ApiError, fetchData, type Endpoints } from './client';
import { reportError } from './rum';

export type Query = { range: Range; region: Region };
type Loaded<T> = { data: T; query: Query };

export type ApiState<T> =
  | { status: 'loading'; last?: Loaded<T> }
  | { status: 'ready'; last: Loaded<T> }
  | { status: 'error'; errorId: string };

/**
 * Loads an endpoint whenever `query` is a new object, and reports any failure to Datadog.
 * Each success returns a new `last.query`, so data that depends on it can load afterwards.
 */
export function useApiData<E extends keyof Endpoints>(endpoint: E, query: Query) {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<ApiState<Endpoints[E]>>({ status: 'loading' });

  useEffect(() => {
    const controller = new AbortController();
    // Keep the previous figures on screen while new ones load.
    setState((prev) => ({ status: 'loading', last: prev.status === 'error' ? undefined : prev.last }));

    fetchData(endpoint, query.range, query.region, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setState({ status: 'ready', last: { data, query: { ...query } } });
      })
      .catch((cause: unknown) => {
        if (controller.signal.aborted) return;
        const error = cause instanceof Error ? cause : new Error(String(cause));
        const api = error instanceof ApiError ? error : undefined;
        const errorId = api?.errorId ?? crypto.randomUUID();
        reportError(error, {
          error_id: errorId,
          // 0 means no response arrived, for example when the network is down.
          http_status: api?.status ?? 0,
          endpoint,
        });
        setState({ status: 'error', errorId });
      });

    return () => controller.abort();
  }, [endpoint, query, attempt]);

  return { state, reload: () => setAttempt((n) => n + 1) };
}
