
'use client';

import { useMemo, useRef, type FC, useState, useEffect } from 'react';
import { PropertyCard } from '@/components/PropertyCard';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import Image from 'next/image';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "@/components/ui/carousel";
import Autoplay from "embla-carousel-autoplay";
import { Search, Award, KeyRound, ArrowRight, Flame, Tag, BedDouble, Bath, Maximize, Upload } from 'lucide-react';
import type { Property, Notification } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Badge } from './ui/badge';
import { useTranslation } from '@/hooks/use-translation';
import { NotificationMarquee } from './NotificationMarquee';

interface HomeClientProps {
  initialProperties: Property[];
  recentNotifications: Notification[];
}

const HeroCarousel: FC<{ properties: Property[] }> = ({ properties }) => {
  const plugin = useRef(Autoplay({ delay: 5000, stopOnInteraction: true }));
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(0);
  const { t } = useTranslation();

  useEffect(() => {
    if (!api) return;
    setCurrent(api.selectedScrollSnap());
    api.on("select", () => setCurrent(api.selectedScrollSnap()));
  }, [api]);

  if (properties.length === 0) {
    return (
      <section className="relative h-[50vh] md:h-[60vh] min-h-[350px] w-full flex items-center justify-center text-center text-white overflow-hidden">
        <Image
          src="https://placehold.co/1920x1080.png"
          alt="Modern buildings"
          fill
          priority
          className="object-cover"
          data-ai-hint="modern city skyline"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-black/60" />
        <div className="relative z-10 container flex flex-col items-center px-4">
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold font-headline mb-4 text-glow animate-fade-in-down">
            {t('findYourDreamProperty')}
          </h1>
          <p className="text-base sm:text-lg md:text-xl text-neutral-200 mb-8 max-w-3xl animate-fade-in-up">
            {t('discoverFineSelection')}
          </p>
          <Button size="lg" asChild className="rounded-full font-bold text-base md:text-lg animate-fade-in-up hover:scale-105 transition-transform duration-300 hover:accent-glow" style={{ animationDelay: '0.5s' }}>
            <Link href="/listings">
              <Search className="mr-2 h-5 w-5" />
              {t('startSearching')}
            </Link>
          </Button>
        </div>
      </section>
    );
  }

  return (
    <section className="relative w-full h-[50vh] md:h-[60vh] min-h-[350px] overflow-hidden bg-background">
      <Carousel
        setApi={setApi}
        plugins={[plugin.current]}
        className="w-full h-full"
        onMouseEnter={plugin.current.stop}
        onMouseLeave={plugin.current.reset}
        opts={{ align: "center", loop: true }}
      >
        <CarouselContent className="-ml-0 h-full">
          {properties.map((property, index) => (
            <CarouselItem key={property.id} className="pl-0 basis-full sm:basis-5/6 md:basis-4/5 lg:basis-3/4 xl:basis-2/3">
              <div className={cn(
                "transition-all duration-500 ease-in-out h-full p-2",
                index === current ? "opacity-100 scale-100" : "opacity-40 scale-90"
              )}>
                <Link href={`/property/${property.id}`} className="block h-full w-full relative group rounded-xl overflow-hidden shadow-lg border">
                  <Image
                    key={property.id} // Essential for forcing re-render on slide change
                    src={property.images[0]}
                    alt={property.title}
                    fill
                    priority={index < 2} // Prioritize only the first couple of images
                    className="object-cover"
                    data-ai-hint="house luxury"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 80vw, 66vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
                  <div className="relative z-10 h-full flex flex-col justify-end items-start text-white p-4 sm:p-6 md:p-8">
                    <Badge variant="default" className="text-sm sm:text-base font-bold mb-3 shadow-lg accent-glow py-1 px-2 sm:px-3 border-2 border-white/50 bg-primary hover:bg-primary/90">
                      <Award className="mr-2 h-5 w-5" />
                      {t('hotDeal')}
                    </Badge>
                    <h2 className="text-xl sm:text-2xl md:text-3xl font-extrabold font-headline mb-1 text-glow">
                      {property.title}
                    </h2>
                    <p className="text-sm sm:text-base text-neutral-200 mb-2 max-w-2xl">
                      {property.address}
                    </p>
                    <p className="text-xl sm:text-2xl md:text-3xl font-bold font-headline text-accent mb-4">
                      ₹{property.price.toLocaleString('en-IN')}
                      {property.type === 'rent' && <span className="text-sm sm:text-base text-neutral-300 font-body font-normal"> / {t('rent')}</span>}
                    </p>
                    <div className="absolute bottom-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <Button size="icon" className="rounded-full pointer-events-none">
                        <ArrowRight className="h-5 w-5" />
                      </Button>
                    </div>
                  </div>
                </Link>
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 z-10 h-10 w-10 md:h-12 md:w-12 bg-black/30 hover:bg-black/60 text-white border-0 backdrop-blur-sm" />
        <CarouselNext className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 z-10 h-10 w-10 md:h-12 md:w-12 bg-black/30 hover:bg-black/60 text-white border-0 backdrop-blur-sm" />
      </Carousel>
    </section>
  );
};

const QuickLinksSection: FC = () => {
  const { t } = useTranslation();
  return (
    <section className="py-8 md:py-12 bg-card">
      <div className="container text-center">
        <h2 className="text-2xl sm:text-3xl font-bold font-headline mb-4">{t('startYourSearch')}</h2>
        <p className="text-sm sm:text-base text-muted-foreground mb-8 max-w-2xl mx-auto">
          {t('quicklyFindProperties')}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-4">
          <Button asChild size="lg" className="rounded-full font-bold grow sm:grow-0" variant="outline">
            <Link href="/listings?type=sale">
              <Tag className="mr-2 h-5 w-5" />
              {t('forSale')}
            </Link>
          </Button>
          <Button asChild size="lg" className="rounded-full font-bold grow sm:grow-0" variant="outline">
            <Link href="/listings?type=rent">
              <KeyRound className="mr-2 h-5 w-5" />
              {t('forRent')}
            </Link>
          </Button>
          <Button asChild size="lg" className="rounded-full font-bold grow sm:grow-0" variant="outline">
            <Link href="/listings?hotDeal=true">
              <Flame className="mr-2 h-5 w-5" />
              {t('hotDeals')}
            </Link>
          </Button>
          <Button asChild size="lg" className="rounded-full font-bold grow sm:grow-0">
            <Link href="/upload">
              <Upload className="mr-2 h-5 w-5" />
              {t('listProperty')}
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
};

// Simplified, lighter card for use inside carousels to improve performance
const CarouselPropertyCard: FC<{ property: Property }> = ({ property }) => {
  const { t } = useTranslation();
  return (
    <Link href={`/property/${property.id}`} className="block h-full">
      <div className="group relative flex flex-col h-full w-full overflow-hidden rounded-lg bg-card shadow-lg transition-all duration-300 hover:scale-105 hover:shadow-accent/20 hover:shadow-2xl">
        <div className="aspect-[4/3] relative block w-full overflow-hidden">
          <Image
            src={property.images[0]}
            alt={property.title}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-110"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            data-ai-hint="house exterior"
          />
        </div>
        <div className="p-3 sm:p-4 space-y-3 sm:space-y-4 flex flex-col flex-grow">
          <h3 className="text-lg sm:text-xl font-headline font-bold truncate">{property.title}</h3>
          <p className="text-sm text-neutral-300 truncate">{property.address}</p>
          <p className="text-xl sm:text-2xl font-bold font-headline text-primary">
            ₹{property.price.toLocaleString('en-IN')}
          </p>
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
                {property.area} {t('sqft')}
              </span>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
};

const ListingsCarouselSection: FC<{ title: React.ReactNode; properties: Property[]; sectionClassName?: string }> = ({ title, properties, sectionClassName }) => {
  const plugin = useRef(Autoplay({ delay: 5000, stopOnInteraction: true }));
  if (properties.length === 0) return null;
  return (
    <section className={cn("py-12 md:py-20", sectionClassName)}>
      <div className="container">
        <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold font-headline mb-12 relative text-center after:content-[''] after:absolute after:w-20 md:after:w-24 after:h-0.5 after:bg-primary after:left-1/2 after:-translate-x-1/2 after:bottom-[-1rem]">
          {title}
        </h2>
        <Carousel
          plugins={[plugin.current]}
          opts={{ align: "start", loop: properties.length > 4 }}
          className="w-full"
          onMouseEnter={plugin.current.stop}
          onMouseLeave={plugin.current.reset}
        >
          <CarouselContent className="-ml-4">
            {properties.map((property) => (
              <CarouselItem key={property.id} className="pl-4 basis-full xs:basis-[85%] sm:basis-1/2 md:basis-1/3 lg:basis-1/4">
                 {/* Using the full PropertyCard here for now, can be swapped for CarouselPropertyCard if more optimization is needed */}
                <PropertyCard property={property} />
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious className="absolute left-[-1rem] top-1/2 -translate-y-1/2 z-10 h-12 w-12 hidden md:flex" />
          <CarouselNext className="absolute right-[-1rem] top-1/2 -translate-y-1/2 z-10 h-12 w-12 hidden md:flex" />
        </Carousel>
      </div>
    </section>
  );
};

const ViewAllPropertiesSection: FC = () => {
  const { t } = useTranslation();
  return (
    <section className="py-12 md:py-20 bg-background text-center">
      <div className="container">
        <h2 className="text-xl sm:text-2xl md:text-3xl font-bold font-headline mb-4">{t('theresMoreToDiscover')}</h2>
        <p className="text-sm sm:text-base text-muted-foreground mb-8 max-w-2xl mx-auto">
          {t('wideRangeOfProperties')}
        </p>
        <Button asChild size="lg" className="rounded-full font-bold">
          <Link href="/listings">
            {t('viewAllProperties')} <ArrowRight className="ml-2 h-5 w-5" />
          </Link>
        </Button>
      </div>
    </section>
  );
};

export function HomeClient({ initialProperties, recentNotifications }: HomeClientProps) {
  const { t } = useTranslation();

  const hotDeals = useMemo(() =>
    initialProperties
      .filter(p => p.isHotDeal)
      .sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime())
      .slice(0, 5), // Limit to 5 for the hero carousel
    [initialProperties]
  );

  const newForSale = useMemo(() =>
    initialProperties
      .filter(p => p.type === 'sale' && !p.isHotDeal) // Exclude hot deals to avoid repetition
      .sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime())
      .slice(0, 8),
    [initialProperties]
  );

  const newForRent = useMemo(() =>
    initialProperties
      .filter(p => p.type === 'rent' && !p.isHotDeal) // Exclude hot deals
      .sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime())
      .slice(0, 8),
    [initialProperties]
  );

  const saleTitle = <>{t('latestPropertiesFor')} <span className="text-primary">{t('sale')}</span></>;
  const rentTitle = <>{t('latestPropertiesFor')} <span className="text-primary">{t('rent')}</span></>;

  return (
    <div className="flex flex-col">
      <HeroCarousel properties={hotDeals} />
      {recentNotifications.length > 0 && <NotificationMarquee notifications={recentNotifications} />}
      <QuickLinksSection />
      <ListingsCarouselSection title={saleTitle} properties={newForSale} sectionClassName="bg-card" />
      <ListingsCarouselSection title={rentTitle} properties={newForRent} sectionClassName="bg-background" />
      <ViewAllPropertiesSection />
    </div>
  );
}

    