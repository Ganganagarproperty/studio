'use client';

import { Heart, BedDouble, Bath, Maximize, Share2, PlayCircle, Phone, MessageCircle, MapPin, Camera } from 'lucide-react';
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
import { ASK_PRICE_LABEL, isAskPrice } from '@/lib/price';

interface PropertyCardProps {
  property: Property;
  aspectRatio?: string;
  sharedImages?: Set<string>;
}

// Housing.com style bada price: ₹95 Lakh / ₹1.25 Crore
function formatPrice(price: number): string {
  if (price >= 10000000) {
    const crore = price / 10000000;
    return `₹${Number.isInteger(crore) ? crore : crore.toFixed(2).replace(/0+$/, '').replace(/\.$/, '')} Crore`;
  }
  if (price >= 100000) {
    const lakh = price / 100000;
    return `₹${Number.isInteger(lakh) ? lakh : lakh.toFixed(2).replace(/0+$/, '').replace(/\.$/, '')} Lakh`;
  }
  return `₹${price.toLocaleString('en-IN')}`;
}

export function PropertyCard({ property, aspectRatio = 'aspect-[16/10]', sharedImages }: PropertyCardProps) {
  const { isFavourite, addFavourite, removeFavourite } = useAppStore();
  const { t } = useTranslation();
  const { toast } = useToast();
  const isFav = isFavourite(property.id);
  const images = getPropertyImages(property, sharedImages);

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

  const handleWhatsApp = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
  };

  const handleCall = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    window.location.href = 'tel:+919414876196';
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

  const askPrice = isAskPrice(property);
  const isPerSqft = !askPrice && property.type === 'sale' && property.priceInputMode === 'perSqft' && !!property.pricePerSqft;
  const pricePerSqft = isPerSqft
    ? property.pricePerSqft
    : property.type === 'sale' && property.price > 0 && property.area > 0
      ? Math.round(property.price / property.area)
      : null;

  const sizeText = property.areaInputMode === 'dimensions' && property.length && property.width
    ? property.area > 0
      ? `${property.area.toLocaleString('en-IN')} ${t('sqft')} (${property.length}×${property.width})`
      : `${property.length}×${property.width} ft`
    : property.area > 0
      ? `${property.area.toLocaleString('en-IN')} ${t('sqft')}`
      : null;

  return (
    <Link href={`/property/${property.id}`} className="block h-full">
      <div className="group relative flex flex-col h-full w-full overflow-hidden rounded-2xl border border-primary/25 bg-card shadow-lg transition-all duration-300 hover:-translate-y-1 hover:shadow-accent/20 hover:shadow-2xl">
        {/* Badi photo */}
        <div className={cn("relative block w-full overflow-hidden", aspectRatio)}>
          <Image
            src={images[0]}
            alt={property.title}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            data-ai-hint="house exterior"
          />

          {/* Photo count */}
          <span className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full bg-black/70 px-2.5 py-1 text-xs font-semibold text-white">
            <Camera className="h-3.5 w-3.5" />1 / {images.length}
          </span>

          {/* Favourite + Share */}
          <div className="absolute top-3 right-3 flex gap-2">
            <Button
              size="icon"
              variant="secondary"
              aria-label="Share"
              className="rounded-full h-9 w-9 bg-black/50 backdrop-blur-sm border-white/20 text-white transition-colors hover:bg-black/70"
              onClick={handleShare}
            >
              <Share2 className="h-4.5 w-4.5" />
            </Button>
            <Button
              size="icon"
              variant="secondary"
              aria-label="Favourite"
              className={cn("rounded-full h-9 w-9 bg-black/50 backdrop-blur-sm border-white/20 transition-colors hover:bg-black/70", isFav ? 'text-red-500' : 'text-white')}
              onClick={toggleFavourite}
            >
              <Heart className={cn('h-5 w-5', isFav && 'fill-current')} />
            </Button>
          </div>

          {/* Badges photo ke neeche */}
          <div className="absolute bottom-3 left-3 flex flex-wrap gap-2">
            <Badge className="bg-primary border-primary text-primary-foreground shadow-lg uppercase tracking-wide">
              {property.type === 'rent' ? t('forRent') : t('forSale')}
            </Badge>
            {property.isHotDeal && (
              <Badge className="bg-red-600 border-red-600 text-white shadow-lg">★ {t('hotDeal')}</Badge>
            )}
            {property.videoUrl && (
              <Badge className="bg-red-600 border-red-600 text-white shadow-lg"><PlayCircle className="h-3.5 w-3.5 mr-1" />Video</Badge>
            )}
          </div>
        </div>

        {/* Detail */}
        <div className="p-4 flex flex-col flex-grow">
          <div className="flex flex-wrap items-baseline gap-x-2">
            <p className="text-2xl sm:text-3xl font-bold font-headline text-primary">
              {askPrice
                ? ASK_PRICE_LABEL
                : isPerSqft
                ? `₹${property.pricePerSqft!.toLocaleString('en-IN')}`
                : property.type === 'rent'
                  ? `₹${property.price.toLocaleString('en-IN')}`
                  : formatPrice(property.price)}
            </p>
            {isPerSqft && (
              <span className="text-sm text-muted-foreground">/ {t('sqft')}</span>
            )}
            {!askPrice && property.type === 'rent' && (
              <span className="text-sm text-muted-foreground">{t('perMonth')}</span>
            )}
            {!isPerSqft && pricePerSqft && (
              <span className="text-sm text-muted-foreground">
                ₹{pricePerSqft.toLocaleString('en-IN')} / {t('sqft')}
              </span>
            )}
          </div>

          <h3 className="mt-1.5 text-lg font-headline font-bold leading-snug line-clamp-1">{property.title}</h3>
          <p className="mt-0.5 flex items-center gap-1 text-sm text-muted-foreground">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-accent" />
            <span className="truncate">{property.address}</span>
          </p>

          {(property.bedrooms > 0 || property.bathrooms > 0 || sizeText) && (
            <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-foreground">
              {property.bedrooms > 0 && (
                <span className="inline-flex items-center gap-1.5">
                  <BedDouble className="h-4 w-4 text-accent" />{property.bedrooms} {t('beds')}
                </span>
              )}
              {property.bathrooms > 0 && (
                <span className="inline-flex items-center gap-1.5">
                  <Bath className="h-4 w-4 text-accent" />{property.bathrooms} {t('baths')}
                </span>
              )}
              {sizeText && (
                <span className="inline-flex items-center gap-1.5">
                  <Maximize className="h-4 w-4 text-accent" />{sizeText}
                </span>
              )}
            </div>
          )}

          {/* Call + WhatsApp card par hi */}
          <div className="mt-auto pt-4 flex gap-2.5">
            <Button
              onClick={handleCall}
              variant="outline"
              className="flex-1 font-bold rounded-xl border-primary text-primary bg-transparent hover:bg-primary hover:text-primary-foreground transition-colors"
            >
              <Phone className="h-4 w-4 mr-1.5" />Call
            </Button>
            <Button
              onClick={handleWhatsApp}
              className="flex-1 font-bold rounded-xl bg-[#25D366] text-black hover:bg-[#1eb856] transition-colors"
            >
              <MessageCircle className="h-4 w-4 mr-1.5" />WhatsApp
            </Button>
          </div>
        </div>
      </div>
    </Link>
  );
}
