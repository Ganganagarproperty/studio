'use client';

import { useAppStore } from '@/hooks/use-app-store';
import { PropertyCard } from '@/components/PropertyCard';
import { Heart } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { useEffect, useState } from 'react';
import type { Property } from '@/lib/types';
import { properties as sampleProperties } from '@/lib/data';
import { PropertyCardSkeleton } from '@/components/PropertyCardSkeleton';
import { useTranslation } from '@/hooks/use-translation';


export default function FavouritesPage() {
  const { favourites } = useAppStore();
  const [favouriteProperties, setFavouriteProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const { t } = useTranslation();

  useEffect(() => {
    const fetchFavouriteProperties = () => {
      if (favourites.length === 0) {
        setFavouriteProperties([]);
        setLoading(false);
        return;
      }

      setLoading(true);
      setTimeout(() => {
        try {
            const propertiesFromSample = sampleProperties.filter(p => favourites.includes(p.id));
            setFavouriteProperties(propertiesFromSample);
        } catch (error) {
            console.error("Error fetching favourite properties from sample data:", error);
            setFavouriteProperties([]);
        } finally {
            setLoading(false);
        }
      }, 300); // Simulate network delay
    };
    
    fetchFavouriteProperties();
  }, [favourites]);

  const pageTitle = <>{t('my')} <span className="text-primary">{t('favourites')}</span></>;

  if (loading) {
    return (
        <div className="container py-12">
            <h1 className="text-3xl md:text-4xl font-bold font-headline mb-12 relative text-center after:content-[''] after:absolute after:w-16 md:after:w-24 after:h-0.5 after:bg-primary after:left-1/2 after:-translate-x-1/2 after:bottom-[-1rem]">{pageTitle}</h1>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                {[...Array(favourites.length || 4)].map((_, i) => <PropertyCardSkeleton key={i} />)}
            </div>
        </div>
    )
  }

  return (
    <div className="container py-12">
      <h1 className="text-3xl md:text-4xl font-bold font-headline mb-12 relative text-center after:content-[''] after:absolute after:w-16 md:after:w-24 after:h-0.5 after:bg-primary after:left-1/2 after:-translate-x-1/2 after:bottom-[-1rem]">{pageTitle}</h1>
      {favouriteProperties.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {favouriteProperties.map(property => (
            <PropertyCard key={property.id} property={property} />
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-card rounded-lg flex flex-col items-center border border-dashed border-border">
            <Heart className="w-16 h-16 md:w-20 md:h-20 text-muted-foreground/30 mb-6" />
          <h2 className="text-2xl md:text-3xl font-headline font-bold mb-2">{t('noFavouritesYet')}</h2>
          <p className="text-muted-foreground mb-6 max-w-sm">{t('noFavouritesDesc')}</p>
          <Button asChild size="lg" className="rounded-full font-bold">
            <Link href="/">{t('exploreProperties')}</Link>
          </Button>
        </div>
      )}
    </div>
  );
}
