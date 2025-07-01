'use client';

import { useAppStore } from '@/hooks/use-app-store';
import { properties } from '@/lib/data';
import { PropertyCard } from '@/components/PropertyCard';
import { Heart } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function FavouritesPage() {
  const { favourites } = useAppStore();
  const favouriteProperties = properties.filter(p => favourites.includes(p.id));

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
