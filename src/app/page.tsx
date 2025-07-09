
import { HomeClient } from '@/components/HomeClient';
import { getProperties, getRecentNotifications } from '@/lib/actions';
import type { Property, Notification } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const properties: Property[] = await getProperties();
  const recentNotifications: Notification[] = await getRecentNotifications(); 
  return <HomeClient initialProperties={properties} recentNotifications={recentNotifications} />;
}
