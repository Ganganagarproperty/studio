
import { HomeClient } from '@/components/HomeClient';
import { properties as sampleProperties } from '@/lib/data';
import type { Property, Notification } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const properties: Property[] = sampleProperties;
  // Set to null as there's no sample data for notifications
  const latestNotification: Notification | null = null; 
  return <HomeClient initialProperties={properties} latestNotification={latestNotification} />;
}
