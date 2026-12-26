import { NextResponse, type NextRequest } from 'next/server';
import {
  OUTAGE_COOKIE,
  parseOutage,
  RANGES,
  REGIONS,
  type ApiErrorBody,
  type Outage,
  type Range,
  type Region,
} from './analytics';

const headers = { 'Cache-Control': 'no-store' };

function fail(status: number, code: string, message: string, errorId: string) {
  return NextResponse.json<ApiErrorBody>({ error: { code, message, errorId } }, { status, headers });
}

/** Answers an analytics request, or fails it when the visitor has simulated one of `brokenBy`. */
export function respond<T>(
  request: NextRequest,
  brokenBy: Outage[],
  load: (range: Range, region: Region) => T,
) {
  const errorId = crypto.randomUUID();
  const { pathname, searchParams } = request.nextUrl;

  const outage = parseOutage(request.cookies.get(OUTAGE_COOKIE)?.value);
  if (outage && brokenBy.includes(outage)) {
    console.error(
      JSON.stringify({ level: 'error', service: 'analytics-api', endpoint: pathname, status: 503, errorId }),
    );
    return fail(503, 'SERVICE_UNAVAILABLE', 'Analytics API is unavailable', errorId);
  }

  const range = RANGES.find((r) => String(r) === (searchParams.get('range') ?? '30'));
  const region = REGIONS.find((r) => r.id === (searchParams.get('region') ?? 'all'));
  if (!range || !region) return fail(400, 'BAD_REQUEST', 'Unknown range or region', errorId);

  return NextResponse.json(load(range, region.id), { headers });
}
