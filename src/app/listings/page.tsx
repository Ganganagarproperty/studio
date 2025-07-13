
import { getProperties } from '@/lib/actions';
import { ListingsClient } from '@/components/ListingsClient';
import ListingsLoading from './loading';
import type { Property } from '@/lib/types';
import { Suspense } from 'react';

export const dynamic = 'force-dynamic';
const PAGE_SIZE = 12;

export default async function ListingsPage() {
  const { properties: initialProperties, lastVisible } = await getProperties(PAGE_SIZE);
  
  // Ensure uniqueness to prevent React keying issues.
  const uniqueProperties = Array.from(new Map(initialProperties.map(p => [p.id, p])).values());

  return (
    <Suspense fallback={<ListingsLoading />}>
      <ListingsClient 
        initialProperties={uniqueProperties} 
        initialLastVisible={lastVisible}
        pageSize={PAGE_SIZE}
      />
    </Suspense>
  );
}
