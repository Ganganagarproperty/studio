
import { HomeClient } from '@/components/HomeClient';
import { properties as sampleProperties } from '@/lib/data';
import type { Property } from '@/lib/types';

// Reverting to sample data to restore the desired carousel design.
// Note: Properties from the database will not appear on the homepage with this change.
export default async function Home() {
  const properties = sampleProperties;
  return <HomeClient initialProperties={properties} />;
}
