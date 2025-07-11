
import { getProperties } from '@/lib/actions';
import { ListingsClient } from '@/components/ListingsClient';
import ListingsLoading from './loading';
import type { Property } from '@/lib/types';
import { Suspense } from 'react';

export const dynamic = 'force-dynamic';

export default async function ListingsPage() {
  const properties: Property[] = await getProperties();
  
  // Ensure uniqueness to prevent React keying issues.
  // This is the most reliable way to fix rendering bugs caused by duplicate data.
  const uniqueProperties = Array.from(new Map(properties.map(p => [p.id, p])).values());

  return (
    <Suspense fallback={<ListingsLoading />}>
      <ListingsClient initialProperties={uniqueProperties} />
    </Suspense>
  );
}
