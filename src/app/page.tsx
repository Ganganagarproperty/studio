
import { HomeClient } from '@/components/HomeClient';
import { getProperties, getRecentNotifications, getNewLaunches } from '@/lib/actions';
import type { Property, Notification, NewLaunch } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function Home() {
  // Fetch the first page of properties for the homepage sections.
  const { properties } = await getProperties(20); 
  const recentNotifications: Notification[] = await getRecentNotifications(); 
  const newLaunches: NewLaunch[] = await getNewLaunches();
  
  return <HomeClient initialProperties={properties} recentNotifications={recentNotifications} initialNewLaunches={initialNewLaunches} />;
}
