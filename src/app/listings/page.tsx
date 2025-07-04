
import { ListingsClient } from '@/components/ListingsClient';
import { properties as sampleProperties } from '@/lib/data';
import type { Property } from '@/lib/types';

// Reverting to sample data to restore the desired design.
// Note: Properties from the database will not appear on this page with this change.
export default async function ListingsPage() {
  const properties = sampleProperties;
  return <ListingsClient initialProperties={properties} />;
}
