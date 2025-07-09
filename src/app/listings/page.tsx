
import { getProperties } from '@/lib/actions';
import type { Property } from '@/lib/types';
import { ListingsClient } from '@/components/ListingsClient';

export const dynamic = 'force-dynamic';

export default async function ListingsPage() {
  const properties: Property[] = await getProperties();
  return <ListingsClient initialProperties={properties} />;
}
