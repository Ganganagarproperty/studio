
'use client';

import { useMemo, useRef, type FC } from 'react';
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
} from "@/components/ui/carousel";
import { Card, CardContent, CardTitle } from '@/components/ui/card';
import Autoplay from "embla-carousel-autoplay";
import { Search, Award, KeyRound, Wallet, ArrowRight } from 'lucide-react';
import type { Property } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Badge } from './ui/badge';

interface HomeClientProps {
  initialProperties: Property[];
}

const HeroSection: FC = () => (
    <section className="relative h-[60vh] md:h-[70vh] w-full flex items-center justify-center text-center text-white overflow-hidden">
      <Image
        src="https://placehold.co/1920x1080.png"
        alt="Modern buildings"
        fill
        priority
        className="object-cover"
        data-ai-hint="modern city skyline"
      />
      <div className="absolute inset-0 bg-black/60" />
      <div className="relative z-10 container flex flex-col items-center px-4">
        <h1 className="text-4xl md:text-6xl font-extrabold font-headline mb-4 text-glow animate-fade-in-down">
          Find Your Dream Property
        </h1>
        <p className="text-lg md:text-xl text-neutral-200 mb-8 max-w-3xl animate-fade-in-up">
          Discover the finest selection of properties in Ganganagar. Your next home is just a search away.
        </p>
        <Button size="lg" asChild className="rounded-full font-bold text-lg animate-fade-in-up hover:scale-105 transition-transform duration-300 hover:accent-glow" style={{ animationDelay: '0.5s' }}>
          <Link href="/listings">
            <Search className="mr-3 h-5 w-5" />
            Start Searching
          </Link>
        </Button>
      </div>
    </section>
);

const HeroCarousel: FC<{ properties: Property[] }> = ({ properties }) => {
  const plugin = useRef(Autoplay({ delay: 5000, stopOnInteraction: true }));
  if (properties.length === 0) return null;

  return (
    <section className="relative w-full h-[60vh] md:h-[80vh] overflow-hidden bg-background">
      <Carousel
        plugins={[plugin.current]}
        className="w-full h-full"
        onMouseEnter={plugin.current.stop}
        onMouseLeave={plugin.current.reset}
        opts={{ loop: true }}
      >
        <CarouselContent className="h-full">
          {properties.map((property, index) => (
            <CarouselItem key={property.id} className="h-full">
              <Link href={`/property/${property.id}`} className="block h-full w-full relative group">
                <Image
                  src={property.images[0]}
                  alt={property.title}
                  fill
                  priority={index === 0}
                  className="object-cover"
                  data-ai-hint="house luxury"
                  sizes="100vw"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent" />
                <div className="relative z-10 container h-full flex flex-col justify-end items-start text-white pb-12 md:pb-20">
                    <Badge variant="destructive" className="text-base font-bold mb-4 shadow-lg accent-glow py-2 px-4 border-2 border-white/50">
                      <Award className="mr-2 h-5 w-5" />
                      Hot Deal
                    </Badge>
                    <h2 className="text-3xl md:text-5xl font-extrabold font-headline mb-2 text-glow">
                      {property.title}
                    </h2>
                    <p className="text-md md:text-lg text-neutral-200 mb-4 max-w-2xl">
                      {property.address}
                    </p>
                    <p className="text-3xl font-bold font-headline text-accent mb-6">
                        ₹{property.price.toLocaleString('en-IN')}
                        {property.type === 'rent' && <span className="text-lg text-neutral-300 font-body font-normal"> / month</span>}
                    </p>
                    <Button size="lg" className="rounded-full font-bold text-lg transition-transform duration-300 group-hover:scale-105 pointer-events-none">
                      <span>View Details</span>
                      <ArrowRight className="ml-2 h-5 w-5" />
                    </Button>
                </div>
              </Link>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious className="absolute left-2 md:left-4 top-1/2 -translate-y-1/2 z-10 h-10 w-10 md:h-12 md:w-12 bg-black/30 hover:bg-black/60 text-white border-0 backdrop-blur-sm" />
        <CarouselNext className="absolute right-2 md:right-4 top-1/2 -translate-y-1/2 z-10 h-10 w-10 md:h-12 md:w-12 bg-black/30 hover:bg-black/60 text-white border-0 backdrop-blur-sm" />
      </Carousel>
    </section>
  );
};


const WhyChooseUsSection: FC = () => {
    const features = [
      {
        icon: Award,
        title: "Quality Listings",
        description: "We provide verified listings with high-quality photos and accurate details."
      },
      {
        icon: KeyRound,
        title: "Easy Access",
        description: "Our user-friendly platform makes finding your perfect property a breeze."
      },
      {
        icon: Wallet,
        title: "Best Prices",
        description: "Get the best deals on the market, whether you're buying or renting."
      }
    ];
  
    return (
      <section className="py-20 bg-background">
        <div className="container">
          <h2 className="text-4xl font-bold font-headline mb-12 relative text-center after:content-[''] after:absolute after:w-24 after:h-0.5 after:bg-primary after:left-1/2 after:-translate-x-1/2 after:bottom-[-1rem]">
            Why <span className="text-primary">Choose Us</span>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <Card key={index} className="text-center bg-card border-border/50 p-8 transform hover:-translate-y-2 transition-transform duration-300">
                  <div className="flex justify-center mb-4">
                    <div className="p-4 bg-primary/20 rounded-full">
                        <feature.icon className="w-10 h-10 text-primary" />
                    </div>
                  </div>
                <CardTitle className="text-xl font-bold font-headline mb-2">{feature.title}</CardTitle>
                <CardContent className="p-0 text-muted-foreground">{feature.description}</CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>
    );
};

const ListingsCarouselSection: FC<{ title: React.ReactNode; properties: Property[]; sectionClassName?: string }> = ({ title, properties, sectionClassName }) => {
    const plugin = useRef(Autoplay({ delay: 5000, stopOnInteraction: true }));
  
    if (properties.length === 0) return null;
  
    return (
      <section className={cn("py-20", sectionClassName)}>
        <div className="container">
          <h2 className="text-4xl font-bold font-headline mb-12 relative text-center after:content-[''] after:absolute after:w-24 after:h-0.5 after:bg-primary after:left-1/2 after:-translate-x-1/2 after:bottom-[-1rem]">
            {title}
          </h2>
          <Carousel
            plugins={[plugin.current]}
            opts={{ align: "start", loop: properties.length > 4 }} // Only loop if more than 4 properties are available
            className="w-full"
            onMouseEnter={plugin.current.stop}
            onMouseLeave={plugin.current.reset}
          >
            <CarouselContent className="-ml-4">
              {properties.map((property, index) => (
                <CarouselItem key={property.id} className="pl-4 md:basis-1/2 lg:basis-1/3 xl:basis-1/4">
                  <PropertyCard property={property} priority={index < 4} />
                </CarouselItem>
              ))}
            </CarouselContent>
            <CarouselPrevious className="absolute left-[-1rem] top-1/2 -translate-y-1/2 z-10 h-12 w-12" />
            <CarouselNext className="absolute right-[-1rem] top-1/2 -translate-y-1/2 z-10 h-12 w-12" />
          </Carousel>
        </div>
      </section>
    );
};

const ViewAllPropertiesSection: FC = () => (
    <section className="py-20 bg-background text-center">
        <div className="container">
            <h2 className="text-3xl font-bold font-headline mb-4">There's More to Discover</h2>
            <p className="text-muted-foreground mb-8 max-w-2xl mx-auto">
                We have a wide range of properties to suit every need and budget. Explore all our listings to find your perfect match.
            </p>
            <Button asChild size="lg" className="rounded-full font-bold">
                <Link href="/listings">
                    View All Properties <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
            </Button>
        </div>
    </section>
);


export function HomeClient({ initialProperties }: HomeClientProps) {
  const hotDeals = useMemo(() => 
    initialProperties
      .filter(p => p.isHotDeal)
      .sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime())
      .slice(0, 8),
    [initialProperties]
  );

  const newForSale = useMemo(() => 
    initialProperties
      .filter(p => p.type === 'sale' && !p.isHotDeal)
      .sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime())
      .slice(0, 8),
    [initialProperties]
  );

  const newForRent = useMemo(() => 
    initialProperties
      .filter(p => p.type === 'rent' && !p.isHotDeal)
      .sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime())
      .slice(0, 8),
    [initialProperties]
  );

  return (
    <div className="flex flex-col">
        {hotDeals.length > 0 ? (
          <HeroCarousel properties={hotDeals} />
        ) : (
          <HeroSection />
        )}
        
        <WhyChooseUsSection />

        <ListingsCarouselSection 
            title={<>Latest Properties for <span className="text-primary">Sale</span></>}
            properties={newForSale}
            sectionClassName="bg-card"
        />

        <ListingsCarouselSection 
            title={<>Latest Properties for <span className="text-primary">Rent</span></>}
            properties={newForRent}
            sectionClassName="bg-background"
        />

        <ViewAllPropertiesSection />
    </div>
  );
}
