'use client';

import { useState, useMemo, useRef, useEffect } from 'react';
import { PropertyCard } from '@/components/PropertyCard';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import Autoplay from "embla-carousel-autoplay";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MoveRight, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import type { Property } from '@/lib/types';
import { db } from '@/lib/firebase';
import { collection, getDocs, query, orderBy } from 'firebase/firestore';
import { properties as sampleProperties } from '@/lib/data';
import { Skeleton } from './ui/skeleton';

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

export function HomeClient() {
  const [allProperties, setAllProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const plugin = useRef(
    Autoplay({ delay: 5000, stopOnInteraction: true })
  );

  useEffect(() => {
    const fetchProperties = async () => {
      setLoading(true);
      try {
        const propertiesCollection = collection(db, 'properties');
        const q = query(propertiesCollection, orderBy('createdAt', 'desc'));
        const querySnapshot = await getDocs(q);
        
        const dbProperties: Property[] = querySnapshot.docs.map(doc => {
          const data = doc.data();
          return {
            id: doc.id,
            ...data
          } as Property;
        });
        
        if (dbProperties.length > 0) {
          setAllProperties(dbProperties);
        } else {
          setAllProperties(sampleProperties);
        }
      } catch (error) {
        console.error("Error fetching properties, falling back to sample data:", error);
        setAllProperties(sampleProperties);
      } finally {
        setLoading(false);
      }
    };
    
    fetchProperties();
  }, []);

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
  const forSale = useMemo(() => filteredProperties.filter(p => p.type === 'sale'), [filteredProperties]);
  const forRent = useMemo(() => filteredProperties.filter(p => p.type === 'rent'), [filteredProperties]);

  const renderProperties = (properties: Property[]) => (
    properties.length > 0 ? (
     <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8 mt-12">
       {properties.slice(0, 8).map((property) => (
         <PropertyCard key={property.id} property={property} />
       ))}
     </div>
   ) : <p className="text-center mt-12 text-muted-foreground text-lg">No properties found.</p>
 );

 if (loading) {
    return (
        <div className="flex flex-col">
            <section className="relative w-full bg-card overflow-hidden">
                <div className="container mx-auto px-0 sm:px-4 relative z-10 py-6">
                    <div className="text-center mb-6 px-4">
                        <Skeleton className="h-10 w-3/4 mx-auto" />
                        <Skeleton className="h-5 w-1/2 mx-auto mt-4" />
                    </div>
                    <div className="w-full max-w-6xl mx-auto p-1">
                        <Skeleton className="w-full aspect-[2.5/1] rounded-lg" />
                    </div>
                    <div className="mt-6 mx-auto max-w-3xl w-full">
                         <Skeleton className="h-16 w-full rounded-full" />
                    </div>
                </div>
            </section>
            <section id="listings" className="py-20 bg-background">
                <div className="container mx-auto">
                    <Skeleton className="h-10 w-1/3 mx-auto mb-12" />
                    <Skeleton className="h-12 w-full max-w-md mx-auto rounded-full mb-12" />
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8 mt-12">
                        {[...Array(8)].map((_, i) => <PropertyCardSkeleton key={i} />)}
                    </div>
                </div>
            </section>
        </div>
    )
 }

  return (
    <div className="flex flex-col">
      <section className="relative w-full bg-card overflow-hidden">
         <div className="container mx-auto px-0 sm:px-4 relative z-10 py-6">
          <div className="text-center mb-6 px-4">
              <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold font-headline text-foreground">
                Welcome to <span className="text-primary">Ganganagar Property</span>
              </h1>
              <p className="mt-2 text-sm md:text-base text-muted-foreground max-w-3xl mx-auto">
                Discover your dream property in the heart of Ganganagar. Your next home is just a click away.
              </p>
          </div>
          
          {hotDeals.length > 0 ? (
            <Carousel
              plugins={[plugin.current]}
              opts={{
                align: "start",
                loop: true,
              }}
              className="w-full max-w-6xl mx-auto"
              onMouseEnter={plugin.current.stop}
              onMouseLeave={plugin.current.reset}
            >
              <CarouselContent>
                {hotDeals.map((property, index) => (
                  <CarouselItem key={property.id} className="basis-full">
                      <div className="p-1">
                        <PropertyCard 
                          property={property} 
                          aspectRatio="aspect-[2.5/1]" 
                          priority={index === 0}
                        />
                      </div>
                  </CarouselItem>
                ))}
              </CarouselContent>
              <CarouselPrevious className="absolute left-2 md:left-4 top-1/2 -translate-y-1/2 z-10 h-10 w-10 md:h-12 md:w-12 bg-black/30 hover:bg-black/60 text-white border-0 backdrop-blur-sm" />
              <CarouselNext className="absolute right-2 md:right-4 top-1/2 -translate-y-1/2 z-10 h-10 w-10 md:h-12 md:w-12 bg-black/30 hover:bg-black/60 text-white border-0 backdrop-blur-sm" />
            </Carousel>
          ) : (
             <div className="text-center py-20 bg-background/50 rounded-lg flex flex-col items-center border border-dashed border-border max-w-6xl mx-auto">
                <h2 className="text-3xl font-headline font-bold mb-2">No Hot Deals Currently</h2>
                <p className="text-muted-foreground mb-6 max-w-sm">Check back later for exclusive deals on the best properties.</p>
             </div>
          )}

          <div className="mt-6 mx-auto max-w-3xl w-full">
            <div className="relative">
                <Search className="absolute left-6 top-1/2 -translate-y-1/2 h-6 w-6 text-muted-foreground" />
                <Input
                    type="search"
                    placeholder="Search all properties by name, address, or type..."
                    className="w-full text-lg pl-16 h-16 rounded-full bg-background/50 focus:ring-accent focus:ring-2"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                />
            </div>
          </div>
        </div>
      </section>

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
            
            <TabsContent value="for-sale" id="for-sale">
              {renderProperties(forSale)}
            </TabsContent>
            <TabsContent value="for-rent" id="for-rent">
              {renderProperties(forRent)}
            </TabsContent>
          </Tabs>
          {filteredProperties.length > 8 && (
            <div className="text-center mt-16">
              <Button size="lg" asChild className="rounded-full font-bold text-lg hover:scale-105 transition-transform duration-300 hover:accent-glow">
                <Link href="#listings">
                  View All Properties
                  <MoveRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
