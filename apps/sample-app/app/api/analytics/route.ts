import type { NextRequest } from 'next/server';
import { getAnalytics } from '@/lib/analytics';
import { respond } from '@/lib/api';

export function GET(request: NextRequest) {
  return respond(request, ['analytics'], getAnalytics);
}
