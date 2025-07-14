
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
import { Search, Award, KeyRound, ArrowRight, Flame, Tag, BedDouble, Bath, Maximize, Upload, Building, Home as HomeIcon, LandPlot, Store } from 'lucide-react';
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

    const categories = [
        { label: t('houses'), href: '/listings?propertyType=House', imageUrl: 'https://placehold.co/300x400.png', hint: 'modern house' },
        { label: t('apartments'), href: '/listings?propertyType=Apartment', imageUrl: 'https://placehold.co/300x400.png', hint: 'apartment building' },
        { label: t('forSale'), href: '/listings?type=sale', imageUrl: 'https://placehold.co/300x400.png', hint: 'house for sale sign' },
        { label: t('forRent'), href: '/listings?type=rent', imageUrl: 'https://placehold.co/300x400.png', hint: 'apartment interior' },
        { label: t('land'), href: '/listings?propertyType=Land', imageUrl: 'https://placehold.co/300x400.png', hint: 'empty land' },
        { label: t('commercial'), href: '/listings?propertyType=Shop%2FRretail', imageUrl: 'https://placehold.co/300x400.png', hint: 'storefront' },
    ];

    return (
        <section className="py-12 md:py-16 bg-card">
            <div className="container">
                <h2 className="text-2xl sm:text-3xl font-bold font-headline mb-4 text-center">{t('startYourSearch')}</h2>
                <p className="text-sm sm:text-base text-muted-foreground mb-10 max-w-2xl mx-auto text-center">
                    {t('quicklyFindProperties')}
                </p>
                <div className="grid grid-cols-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 md:gap-6">
                    {categories.map((category) => (
                        <Link href={category.href} key={category.label} className="group text-center space-y-3">
                            <div className="relative aspect-square w-full rounded-2xl overflow-hidden shadow-lg transform transition-all duration-300 group-hover:scale-105 group-hover:shadow-primary/30">
                                <Image
                                    src={category.imageUrl}
                                    alt={category.label}
                                    fill
                                    className="object-cover"
                                    sizes="(max-width: 640px) 33vw, (max-width: 768px) 33vw, (max-width: 1024px) 25vw, 16vw"
                                    data-ai-hint={category.hint}
                                />
                                 <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
                            </div>
                            <span className="font-semibold text-sm sm:text-base group-hover:text-primary transition-colors">{category.label}</span>
                        </Link>
                    ))}
                </div>
            </div>
        </section>
    );
};

const ListingsCarouselSection: FC<{ title: React.ReactNode; properties: Property[]; sectionClassName?: string }> = ({ title, properties, sectionClassName }) => {
  const plugin = useRef(Autoplay({ delay: 1000, stopOnInteraction: true }));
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
      .filter(p => p.type === 'sale') // Exclude hot deals to avoid repetition
      .sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime())
      .slice(0, 8),
    [initialProperties]
  );

  const newForRent = useMemo(() =>
    initialProperties
      .filter(p => p.type === 'rent') // Exclude hot deals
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
