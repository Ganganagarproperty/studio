
'use client';

import { Heart, BedDouble, Bath, Maximize, Share2, PlayCircle } from 'lucide-react';
import { Button } from './ui/button';
import { useAppStore } from '@/hooks/use-app-store';
import type { Property } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Badge } from './ui/badge';
import Link from 'next/link';
import { useTranslation } from '@/hooks/use-translation';
import Image from 'next/image';
import { useToast } from '@/hooks/use-toast';
import { getPropertyImages } from '@/lib/property-image';

interface PropertyCardProps {
  property: Property;
  aspectRatio?: string;
}

export function PropertyCard({ property, aspectRatio = 'aspect-[4/3]' }: PropertyCardProps) {
  const { isFavourite, addFavourite, removeFavourite } = useAppStore();
  const { t } = useTranslation();
  const { toast } = useToast();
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
  
  const inquiryText = `Hello, I am interested in your property listed on Ganganagar Property: "${property.title}" (ID: ${property.id}). Please provide more details.`;
  const whatsappUrl = `https://wa.me/919414876196?text=${encodeURIComponent(inquiryText)}`;

  const handleInquire = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
  };

  const handleShare = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    const shareData = {
        title: "Ganganagar Property",
        text: `Check out this property: ${property.title}`,
        url: window.location.origin + `/property/${property.id}`,
    };

    try {
        if (navigator.share) {
            await navigator.share(shareData);
        } else {
            throw new Error("Web Share API not supported.");
        }
    } catch (err: any) {
        if (err.name === 'AbortError') return;

        try {
            await navigator.clipboard.writeText(shareData.url);
            toast({
                title: "Link Copied",
                description: "The property link has been copied to your clipboard.",
            });
        } catch (copyError) {
            console.error('Failed to both share and copy:', err, copyError);
            toast({
                variant: 'destructive',
                title: 'Could not share or copy',
                description: 'There was an error trying to share this property.',
            });
        }
    }
  };


  return (
    <Link href={`/property/${property.id}`} className="block h-full">
      <div className="group relative flex flex-col h-full w-full overflow-hidden rounded-lg bg-card shadow-lg transition-all duration-300 hover:scale-105 hover:shadow-accent/20 hover:shadow-2xl">
        <div className={cn("relative block w-full overflow-hidden", aspectRatio)}>
          <Image
            src={getPropertyImages(property)[0]}
            alt={property.title}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-110"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            data-ai-hint="house exterior"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent"></div>
          
          <div className="absolute top-3 left-3 right-3 flex justify-between items-start">
              <div className="flex flex-wrap gap-2">
                {property.isHotDeal && (
                    <Badge className="bg-primary border-primary text-primary-foreground shadow-lg">{t('hotDeal')}</Badge>
                )}
                {property.propertyType && (
                    <Badge variant="secondary" className="shadow-lg">{property.propertyType}</Badge>
                )}
                {property.videoUrl && (
                    <Badge className="bg-red-600 border-red-600 text-white shadow-lg"><PlayCircle className="h-3.5 w-3.5 mr-1" />Video</Badge>
                )}
              </div>
              <Button
                size="icon"
                variant="secondary"
                className={cn("rounded-full h-9 w-9 sm:h-10 sm:w-10 bg-white/20 backdrop-blur-sm border-white/30 transition-colors", isFav ? 'text-red-500' : 'text-white')}
                onClick={toggleFavourite}
              >
                <Heart className={cn('h-5 w-5', isFav && 'fill-current')} />
              </Button>
          </div>

          <div className="absolute bottom-0 left-0 right-0 p-3 sm:p-4 text-white">
              <h3 className="text-lg sm:text-xl font-headline font-bold truncate">{property.title}</h3>
              <p className="text-sm text-neutral-300 truncate">{property.address}</p>
          </div>
        </div>
        
        <div className="p-3 sm:p-4 space-y-3 sm:space-y-4 flex flex-col flex-grow">
          <div className="flex items-baseline justify-between">
              <p className="text-xl sm:text-2xl font-bold font-headline text-primary">
              {property.type === 'sale' && property.priceInputMode === 'perSqft' && property.pricePerSqft ?
                `₹${property.pricePerSqft.toLocaleString('en-IN')}` :
                `₹${property.price.toLocaleString('en-IN')}`
              }
              </p>
              {property.type === 'sale' && property.priceInputMode === 'perSqft' && property.pricePerSqft ?
                <span className="text-xs sm:text-sm text-muted-foreground">/ {t('sqft')}</span> :
                (property.type === 'rent' && <span className="text-xs sm:text-sm text-muted-foreground">{t('perMonth')}</span>)
              }
          </div>
          {property.type === 'sale' && property.priceInputMode !== 'perSqft' && property.price > 0 && property.area > 0 && (
            <p className="text-xs sm:text-sm text-muted-foreground -mt-1">≈ ₹{Math.round(property.price / property.area).toLocaleString('en-IN')} / {t('sqft')}</p>
          )}
          <div className="flex justify-around text-sm text-muted-foreground border-t pt-3 sm:pt-4">
             {property.bedrooms > 0 && (
                <div className="flex flex-col items-center gap-1">
                <BedDouble className="h-5 w-5 text-accent" />
                <span className="text-xs text-foreground">{property.bedrooms} {t('beds')}</span>
                </div>
            )}
            {property.bathrooms > 0 && (
                <div className="flex flex-col items-center gap-1">
                <Bath className="h-5 w-5 text-accent" />
                <span className="text-xs text-foreground">{property.bathrooms} {t('baths')}</span>
                </div>
            )}
            <div className="flex flex-col items-center gap-1">
              <Maximize className="h-5 w-5 text-accent" />
              <span className="text-xs text-foreground">
                {property.areaInputMode === 'dimensions' && property.length && property.width
                    ? `${property.length}x${property.width} ft`
                    : `${property.area} ${t('sqft')}`
                }
              </span>
            </div>
          </div>
           <div className="mt-auto pt-3 sm:pt-4 flex gap-2">
            <Button onClick={handleInquire} className="w-full font-bold rounded-full bg-primary/90 hover:bg-primary hover:scale-105 transition-transform text-sm sm:text-base">
              {t('inquireNow')}
            </Button>
             <Button onClick={handleShare} variant="outline" size="icon" className="rounded-full flex-shrink-0">
                <Share2 className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </div>
    </Link>
  );
}
