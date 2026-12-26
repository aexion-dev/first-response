import { cookies } from 'next/headers';
import { NextResponse, type NextRequest } from 'next/server';
import { getAnalytics, OUTAGE_COOKIE, RANGES, REGIONS, type ApiErrorBody } from '@/lib/analytics';

const headers = { 'Cache-Control': 'no-store' };

export async function GET(request: NextRequest) {
  if ((await cookies()).has(OUTAGE_COOKIE)) {
    const errorId = crypto.randomUUID();
    console.error(JSON.stringify({ level: 'error', service: 'analytics-api', status: 503, errorId }));
    return NextResponse.json<ApiErrorBody>(
      { error: { code: 'SERVICE_UNAVAILABLE', message: 'Analytics API is unavailable', errorId } },
      { status: 503, headers },
    );
  }

  const params = request.nextUrl.searchParams;
  const range = RANGES.find((r) => String(r) === (params.get('range') ?? '30'));
  const region = REGIONS.find((r) => r.id === (params.get('region') ?? 'all'));
  if (!range || !region) {
    return NextResponse.json<ApiErrorBody>(
      {
        error: {
          code: 'BAD_REQUEST',
          message: 'Unknown range or region',
          errorId: crypto.randomUUID(),
        },
      },
      { status: 400, headers },
    );
  }

  return NextResponse.json(getAnalytics(range, region.id), { headers });
}
