
import { getProperties } from '@/lib/actions';
import { ListingsClient } from '@/components/ListingsClient';
import ListingsLoading from './loading';
import type { Property } from '@/lib/types';
import { Suspense } from 'react';

export const dynamic = 'force-dynamic';

export default async function ListingsPage() {
  const initialProperties: Property[] = await getProperties();
  
  return (
    <Suspense fallback={<ListingsLoading />}>
      <ListingsClient initialProperties={initialProperties} />
    </Suspense>
  );
}
