'use client';

import { useState, useMemo, useRef, type FC } from 'react';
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
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import Autoplay from "embla-carousel-autoplay";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MoveRight, Search, Award, KeyRound, Wallet } from 'lucide-react';
import { Input } from '@/components/ui/input';
import type { Property } from '@/lib/types';

interface HomeClientProps {
  initialProperties: Property[];
}

const HeroSection: FC<{ onSearch: (query: string) => void }> = ({ onSearch }) => (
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
      <div className="w-full max-w-2xl relative animate-fade-in-up" style={{ animationDelay: '0.5s' }}>
        <Search className="absolute left-6 top-1/2 -translate-y-1/2 h-6 w-6 text-muted-foreground" />
        <Input
          type="search"
          placeholder="Search by name, address, or type..."
          className="w-full text-lg pl-16 h-16 rounded-full bg-background/80 border-2 border-transparent focus:ring-accent focus:border-accent"
          onChange={(e) => onSearch(e.target.value)}
        />
      </div>
    </div>
  </section>
);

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

const FeaturedListingsSection: FC<{ hotDeals: Property[] }> = ({ hotDeals }) => {
    const plugin = useRef(Autoplay({ delay: 5000, stopOnInteraction: true }));
  
    if (hotDeals.length === 0) return null;
  
    return (
      <section className="py-20 bg-card">
        <div className="container">
          <h2 className="text-4xl font-bold font-headline mb-12 relative text-center after:content-[''] after:absolute after:w-24 after:h-0.5 after:bg-primary after:left-1/2 after:-translate-x-1/2 after:bottom-[-1rem]">
            Featured <span className="text-primary">Listings</span>
          </h2>
          <Carousel
            plugins={[plugin.current]}
            opts={{ align: "start", loop: true }}
            className="w-full"
            onMouseEnter={plugin.current.stop}
            onMouseLeave={plugin.current.reset}
          >
            <CarouselContent className="-ml-4">
              {hotDeals.map((property, index) => (
                <CarouselItem key={property.id} className="pl-4 md:basis-1/2 lg:basis-1/3">
                  <PropertyCard property={property} priority={index < 3} />
                </CarouselItem>
              ))}
            </CarouselContent>
            <CarouselPrevious className="absolute left-0 top-1/2 -translate-y-1/2 z-10" />
            <CarouselNext className="absolute right-0 top-1/2 -translate-y-1/2 z-10" />
          </Carousel>
        </div>
      </section>
    );
};

const ListingsSection: FC<{ filteredProperties: Property[] }> = ({ filteredProperties }) => {
    const forSale = useMemo(() => filteredProperties.filter(p => p.type === 'sale'), [filteredProperties]);
    const forRent = useMemo(() => filteredProperties.filter(p => p.type === 'rent'), [filteredProperties]);
  
    const renderProperties = (properties: Property[]) => (
      properties.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8 mt-12">
          {properties.slice(0, 8).map((property) => (
            <PropertyCard key={property.id} property={property} />
          ))}
        </div>
      ) : <p className="text-center mt-12 text-muted-foreground text-lg">No properties found.</p>
    );
  
    return (
      <section id="listings" className="py-20 bg-background">
        <div className="container mx-auto">
          <h2 className="text-4xl font-bold font-headline mb-12 relative text-center after:content-[''] after:absolute after:w-24 after:h-0.5 after:bg-primary after:left-1/2 after:-translate-x-1/2 after:bottom-[-1rem]">
            Explore <span className="text-primary">Properties</span>
          </h2>
          <Tabs defaultValue="for-sale" className="w-full">
            <TabsList className="grid w-full max-w-md mx-auto grid-cols-2 h-12 rounded-full">
              <TabsTrigger value="for-sale" className="text-base rounded-full">For Sale ({forSale.length})</TabsTrigger>
              <TabsTrigger value="for-rent" className="text-base rounded-full">For Rent ({forRent.length})</TabsTrigger>
            </TabsList>
            <TabsContent value="for-sale">{renderProperties(forSale)}</TabsContent>
            <TabsContent value="for-rent">{renderProperties(forRent)}</TabsContent>
          </Tabs>
          {filteredProperties.length > 8 && (
            <div className="text-center mt-16">
              <Button size="lg" asChild className="rounded-full font-bold text-lg hover:scale-105 transition-transform duration-300 hover:accent-glow">
                <Link href="#listings">
                  View All Properties <MoveRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
            </div>
          )}
        </div>
      </section>
    );
};

export function HomeClient({ initialProperties }: HomeClientProps) {
  const [allProperties] = useState<Property[]>(initialProperties);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredProperties = useMemo(() => {
    const query = searchQuery.toLowerCase();
    if (!query) return allProperties;
    return allProperties.filter(property =>
      property.title.toLowerCase().includes(query) ||
      property.address.toLowerCase().includes(query) ||
      property.propertyType.toLowerCase().includes(query)
    );
  }, [searchQuery, allProperties]);
  
  const hotDeals = useMemo(() => allProperties.filter(p => p.isHotDeal), [allProperties]);

  return (
    <div className="flex flex-col">
        <HeroSection onSearch={setSearchQuery} />
        <WhyChooseUsSection />
        <FeaturedListingsSection hotDeals={hotDeals} />
        <ListingsSection filteredProperties={filteredProperties} />
    </div>
  );
}
