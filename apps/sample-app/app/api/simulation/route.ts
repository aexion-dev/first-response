import { NextResponse } from 'next/server';
import { OUTAGE_COOKIE } from '@/lib/analytics';

// The outage lives in a cookie, so it only affects the browser that started it
// and still works when the app runs on more than one server.

export async function POST() {
  const response = NextResponse.json({ outage: true });
  response.cookies.set(OUTAGE_COOKIE, '1', { httpOnly: true, sameSite: 'strict', path: '/', maxAge: 3600 });
  return response;
}

export async function DELETE() {
  const response = NextResponse.json({ outage: false });
  response.cookies.delete(OUTAGE_COOKIE);
  return response;
}
