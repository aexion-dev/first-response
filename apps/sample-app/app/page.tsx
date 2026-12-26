import { cookies } from 'next/headers';
import { Dashboard } from '@/components/Dashboard';
import { OUTAGE_COOKIE } from '@/lib/analytics';

export default async function Page() {
  return <Dashboard initialOutage={(await cookies()).has(OUTAGE_COOKIE)} />;
}
