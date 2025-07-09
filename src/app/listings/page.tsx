
import { getProperties } from '@/lib/actions';
import { ListingsClient } from '@/components/ListingsClient';
import ListingsLoading from './loading';
import type { Property } from '@/lib/types';
import { Suspense } from 'react';

export const dynamic = 'force-dynamic';

async function ListingsData() {
  const initialProperties: Property[] = await getProperties();
  return <ListingsClient initialProperties={initialProperties} />;
}

export default function ListingsPage() {
  return (
    <Suspense fallback={<ListingsLoading />}>
      <ListingsData />
    </Suspense>
  );
}
