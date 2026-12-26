import type { Analytics, ApiErrorBody, Range, Region } from './analytics';

export class AnalyticsApiError extends Error {
  constructor(
    readonly status: number,
    readonly errorId: string,
  ) {
    super(`Analytics API request failed with status ${status}`);
    this.name = 'AnalyticsApiError';
  }
}

export async function fetchAnalytics(range: Range, region: Region, signal: AbortSignal): Promise<Analytics> {
  const response = await fetch(`/api/analytics?range=${range}&region=${region}`, { signal });
  if (!response.ok) {
    // A proxy or crash may not return our JSON, so fall back to an ID made here.
    const body = (await response.json().catch(() => null)) as ApiErrorBody | null;
    throw new AnalyticsApiError(response.status, body?.error?.errorId ?? crypto.randomUUID());
  }
  return response.json();
}
