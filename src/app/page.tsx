
import { HomeClient } from '@/components/HomeClient';
import { getProperties, getRecentNotifications } from '@/lib/actions';
import type { Property, Notification } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function Home() {
  // Fetch the first page of properties for the homepage sections.
  const { properties } = await getProperties(20); 
  const recentNotifications: Notification[] = await getRecentNotifications(); 
  
  return <HomeClient initialProperties={properties} recentNotifications={recentNotifications} />;
}
