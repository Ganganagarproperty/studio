'use client';

import { useAppStore } from '@/hooks/use-app-store';
import { PropertyCard } from '@/components/PropertyCard';
import { Heart } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { useEffect, useState } from 'react';
import { collection, getDocs, query, orderBy } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { Property } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { properties as sampleProperties } from '@/lib/data';

const PropertyCardSkeleton = () => (
    <div className="space-y-2 rounded-lg border bg-card p-1">
      <Skeleton className="w-full aspect-video" />
      <div className="p-4 space-y-3">
        <Skeleton className="h-6 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-8 w-1/3" />
        <div className="flex justify-between border-t pt-3 mt-3">
          <Skeleton className="h-5 w-1/4" />
          <Skeleton className="h-5 w-1/4" />
          <Skeleton className="h-5 w-1/4" />
        </div>
        <Skeleton className="h-10 w-full pt-4" />
      </div>
    </div>
  );

export default function FavouritesPage() {
  const { favourites } = useAppStore();
  const [allProperties, setAllProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProperties = async () => {
      setLoading(true);
      try {
        const propertiesQuery = query(collection(db, "properties"), orderBy("createdAt", "desc"));
        const querySnapshot = await getDocs(propertiesQuery);

        if (querySnapshot.empty) {
          setAllProperties(sampleProperties);
        } else {
          const dbProperties: Property[] = querySnapshot.docs.map(doc => {
              const data = doc.data();
              return { id: doc.id, ...data } as Property;
          });
          setAllProperties(dbProperties);
        }
      } catch (error) {
        console.error("Error fetching properties:", error);
        setAllProperties(sampleProperties); // Fallback to sample data on error
      } finally {
        setLoading(false);
      }
    };
    fetchProperties();
  }, []);

  const favouriteProperties = allProperties.filter(p => favourites.includes(p.id));

  if (loading) {
    return (
        <div className="container py-12">
            <h1 className="text-4xl font-bold font-headline mb-12 relative text-center after:content-[''] after:absolute after:w-24 after:h-0.5 after:bg-primary after:left-1/2 after:-translate-x-1/2 after:bottom-[-1rem]">My <span className="text-primary">Favourites</span></h1>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                {[...Array(4)].map((_, i) => <PropertyCardSkeleton key={i} />)}
            </div>
        </div>
    )
  }

  return (
    <div className="container py-12">
      <h1 className="text-4xl font-bold font-headline mb-12 relative text-center after:content-[''] after:absolute after:w-24 after:h-0.5 after:bg-primary after:left-1/2 after:-translate-x-1/2 after:bottom-[-1rem]">My <span className="text-primary">Favourites</span></h1>
      {favouriteProperties.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {favouriteProperties.map(property => (
            <PropertyCard key={property.id} property={property} />
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-card rounded-lg flex flex-col items-center border border-dashed border-border">
            <Heart className="w-20 h-20 text-muted-foreground/30 mb-6" />
          <h2 className="text-3xl font-headline font-bold mb-2">No Favourites Yet</h2>
          <p className="text-muted-foreground mb-6 max-w-sm">You haven't added any properties to your favourites. Click the heart icon on any property to save it here for later.</p>
          <Button asChild size="lg" className="rounded-full font-bold">
            <Link href="/">Explore Properties</Link>
          </Button>
        </div>
      )}
    </div>
  );
}
