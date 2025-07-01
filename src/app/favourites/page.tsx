'use client';

import { useAppStore } from '@/hooks/use-app-store';
import { PropertyCard } from '@/components/PropertyCard';
import { Heart } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { useEffect, useState } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { Property } from '@/lib/types';
import { properties as staticProperties } from '@/lib/data';
import { Skeleton } from '@/components/ui/skeleton';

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
      try {
        const querySnapshot = await getDocs(collection(db, "properties"));
        const dbProperties: Property[] = querySnapshot.docs.map(doc => {
            const data = doc.data();
            return { id: doc.id, ...data } as Property;
        });
        
        const combined = [...dbProperties, ...staticProperties];
        const uniqueProperties = combined.filter((v,i,a)=>a.findIndex(t=>(t.id === v.id))===i);

        setAllProperties(uniqueProperties);
      } catch (error) {
        console.error("Error fetching properties:", error);
        setAllProperties(staticProperties);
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
            <h1 className="text-3xl md:text-4xl font-bold font-headline mb-8">My Favourites</h1>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(3)].map((_, i) => <PropertyCardSkeleton key={i} />)}
            </div>
        </div>
    )
  }

  return (
    <div className="container py-12">
      <h1 className="text-3xl md:text-4xl font-bold font-headline mb-8">My Favourites</h1>
      {favouriteProperties.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {favouriteProperties.map(property => (
            <PropertyCard key={property.id} property={property} />
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-card rounded-lg flex flex-col items-center">
            <Heart className="w-16 h-16 text-muted-foreground/50 mb-4" />
          <h2 className="text-2xl font-semibold mb-2">No Favourites Yet</h2>
          <p className="text-muted-foreground mb-6">Click the heart on any property to save it here.</p>
          <Button asChild>
            <Link href="/">Explore Properties</Link>
          </Button>
        </div>
      )}
    </div>
  );
}
