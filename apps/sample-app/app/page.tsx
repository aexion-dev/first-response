import { cookies } from 'next/headers';
import { Dashboard } from '@/components/Dashboard';
import { OUTAGE_COOKIE, parseOutage } from '@/lib/analytics';

export default async function Page() {
  return <Dashboard initialOutage={parseOutage((await cookies()).get(OUTAGE_COOKIE)?.value)} />;
}
