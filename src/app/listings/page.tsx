
import { properties as sampleProperties } from '@/lib/data';
import type { Property } from '@/lib/types';
import { ListingsClient } from '@/components/ListingsClient';

export const dynamic = 'force-dynamic';

export default async function ListingsPage() {
  const properties: Property[] = sampleProperties;
  return <ListingsClient initialProperties={properties} />;
}
