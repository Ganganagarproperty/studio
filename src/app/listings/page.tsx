
import { getProperties, getNewLaunches } from '@/lib/actions';
import { ListingsClient } from '@/components/ListingsClient';
import ListingsLoading from './loading';
import type { Property, NewLaunch } from '@/lib/types';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Properties for Sale & Rent in Sri Ganganagar',
  description: 'Sri Ganganagar me bikau aur kiraye ke ghar, plot, flat aur dukaan ki latest listings dekhein — Ganganagar Property (Black Brokers).',
  alternates: { canonical: '/listings' },
};
import { Suspense } from 'react';

export const dynamic = 'force-dynamic';
const PAGE_SIZE = 12;

export default async function ListingsPage() {
  // Fetch both properties and new launches
  const { properties: initialProperties, lastVisible, sharedImages } = await getProperties(PAGE_SIZE);
  const newLaunches = await getNewLaunches();
  
  // Ensure uniqueness to prevent React keying issues.
  const uniqueProperties = Array.from(new Map(initialProperties.map(p => [p.id, p])).values());

  return (
    <Suspense fallback={<ListingsLoading />}>
      <ListingsClient 
        initialProperties={uniqueProperties} 
        initialNewLaunches={newLaunches}
        initialLastVisible={lastVisible} // lastVisible is now a string (ID) or null
        pageSize={PAGE_SIZE}
        initialSharedImages={sharedImages}
      />
    </Suspense>
  );
}
