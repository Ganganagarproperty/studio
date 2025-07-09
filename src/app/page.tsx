
import { HomeClient } from '@/components/HomeClient';
import { getProperties, getLatestNotification } from '@/lib/actions';
import type { Property, Notification } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const properties: Property[] = await getProperties();
  const latestNotification: Notification | null = await getLatestNotification(); 
  return <HomeClient initialProperties={properties} latestNotification={latestNotification} />;
}
