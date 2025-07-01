'use client';

import Image from 'next/image';
import { Heart, BedDouble, Bath, Car, Maximize } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from './ui/card';
import { useAppStore } from '@/hooks/use-app-store';
import type { Property } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Badge } from './ui/badge';

interface PropertyCardProps {
  property: Property;
}

export function PropertyCard({ property }: PropertyCardProps) {
  const { isFavourite, addFavourite, removeFavourite } = useAppStore();
  const isFav = isFavourite(property.id);

  const toggleFavourite = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isFav) {
      removeFavourite(property.id);
    } else {
      addFavourite(property.id);
    }
  };
  
  const inquiryText = `Hello, I am interested in your property listed on Ganganagar Homes Hub: "${property.title}" (ID: ${property.id}). Please provide more details.`;
  const whatsappUrl = `https://wa.me/919414876196?text=${encodeURIComponent(inquiryText)}`;

  return (
    <Card className="w-full overflow-hidden transition-all hover:shadow-lg hover:-translate-y-1">
      <CardHeader className="p-0 relative">
        <Image
          src={property.images[0]}
          alt={property.title}
          width={400}
          height={250}
          className="object-cover w-full aspect-video"
          data-ai-hint="house exterior"
        />
        <Button
          size="icon"
          variant="secondary"
          className="absolute top-2 right-2 rounded-full h-9 w-9"
          onClick={toggleFavourite}
          aria-label={isFav ? 'Remove from Favourites' : 'Add to Favourites'}
        >
          <Heart className={cn('h-5 w-5', isFav ? 'fill-red-500 text-red-500' : 'text-foreground')} />
        </Button>
         {property.isHotDeal && <Badge className="absolute top-2 left-2 bg-accent text-accent-foreground">Hot Deal</Badge>}
      </CardHeader>
      <CardContent className="p-4 space-y-2">
        <CardTitle className="text-lg font-headline truncate">{property.title}</CardTitle>
        <CardDescription className="text-muted-foreground">{property.address}</CardDescription>
        <div className="flex items-baseline gap-2">
            <p className="text-2xl font-bold text-primary font-headline">
            ₹{property.price.toLocaleString('en-IN')}
            </p>
            {property.type === 'rent' && <span className="text-muted-foreground">/ month</span>}
        </div>
        <div className="flex justify-between text-sm text-muted-foreground border-t pt-3 mt-3">
          <div className="flex items-center gap-2">
            <BedDouble className="h-4 w-4 text-accent" />
            <span>{property.bedrooms} Beds</span>
          </div>
          <div className="flex items-center gap-2">
            <Bath className="h-4 w-4 text-accent" />
            <span>{property.bathrooms} Baths</span>
          </div>
          <div className="flex items-center gap-2">
            <Maximize className="h-4 w-4 text-accent" />
            <span>{property.area} sqft</span>
          </div>
        </div>
      </CardContent>
      <CardFooter className="p-4">
        <Button asChild className="w-full bg-primary/90 hover:bg-primary">
          <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">Inquire Now</a>
        </Button>
      </CardFooter>
    </Card>
  );
}
