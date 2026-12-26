import { NextResponse, type NextRequest } from 'next/server';
import { OUTAGE_COOKIE, type Outage } from '@/lib/analytics';

// The outage lives in a cookie, so it only affects the browser that started it
// and still works when the app runs on more than one server.

export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => null)) as { outage?: unknown } | null;
  if (body?.outage !== 'analytics' && body?.outage !== 'products') {
    return NextResponse.json({ error: 'Unknown outage' }, { status: 400 });
  }
  const outage: Outage = body.outage;
  const response = NextResponse.json({ outage });
  response.cookies.set(OUTAGE_COOKIE, outage, { httpOnly: true, sameSite: 'strict', path: '/', maxAge: 3600 });
  return response;
}

export async function DELETE() {
  const response = NextResponse.json({ outage: null });
  response.cookies.delete(OUTAGE_COOKIE);
  return response;
}
