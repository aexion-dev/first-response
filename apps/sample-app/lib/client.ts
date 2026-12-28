import type { Analytics, ApiErrorBody, Product, Range, Region } from './analytics';

/** Every endpoint the dashboard reads, with the data it returns. */
export type Endpoints = {
  '/api/analytics': Analytics;
  '/api/top-products': Product[];
};

const NAMES: Record<keyof Endpoints, string> = {
  '/api/analytics': 'Analytics API',
  '/api/top-products': 'Top products API',
};

export class ApiError extends Error {
  constructor(
    endpoint: keyof Endpoints,
    readonly status: number,
    readonly errorId: string,
    problem = `request failed with status ${status}`,
  ) {
    super(`${NAMES[endpoint]} ${problem}`);
    this.name = 'ApiError';
  }
}

export async function fetchData<E extends keyof Endpoints>(
  endpoint: E,
  range: Range,
  region: Region,
  signal: AbortSignal,
): Promise<Endpoints[E]> {
  const response = await fetch(`${endpoint}?range=${range}&region=${region}`, { signal });
  if (!response.ok) {
    // A proxy or crash may not return our JSON, so fall back to an ID made here.
    const body = (await response.json().catch(() => null)) as ApiErrorBody | null;
    throw new ApiError(endpoint, response.status, body?.error?.errorId ?? crypto.randomUUID());
  }
  try {
    return await response.json();
  } catch {
    // A reply did arrive, so keep its status. Only a missing reply is reported as 0.
    throw new ApiError(endpoint, response.status, crypto.randomUUID(), 'sent a reply that could not be read');
  }
}
