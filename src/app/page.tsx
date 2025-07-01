'use client';

import { useState, useEffect, useMemo } from 'react';
import { properties as staticProperties } from '@/lib/data';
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MoveRight, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { db } from '@/lib/firebase';
import { collection, getDocs } from 'firebase/firestore';
import type { Property } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';

const PropertyCardSkeleton = () => (
  <div className="space-y-2 rounded-lg border bg-card p-1">
    <Skeleton className="w-full aspect-[4/3]" />
    <div className="p-4 space-y-3">
      <Skeleton className="h-6 w-3/4" />
      <Skeleton className="h-4 w-1/2" />
      <div className="flex justify-between border-t pt-3 mt-3">
        <Skeleton className="h-5 w-1/4" />
        <Skeleton className="h-5 w-1/4" />
        <Skeleton className="h-5 w-1/4" />
      </div>
      <Skeleton className="h-10 w-full pt-4" />
    </div>
  </div>
);

export default function Home() {
  const [allProperties, setAllProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const fetchProperties = async () => {
      try {
        const propertiesCollection = collection(db, 'properties');
        const querySnapshot = await getDocs(propertiesCollection);
        
        const dbProperties: Property[] = querySnapshot.docs.map(doc => {
          const data = doc.data();
          return {
            id: doc.id,
            title: data.title,
            type: data.type,
            propertyType: data.propertyType,
            price: data.price,
            address: data.address,
            bedrooms: data.bedrooms,
            bathrooms: data.bathrooms,
            area: data.area,
            images: data.images,
            features: data.features,
            isHotDeal: data.isHotDeal || false,
            createdAt: data.createdAt,
          } as Property;
        });
        
        dbProperties.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());

        const combined = [...dbProperties, ...staticProperties];
        const uniqueProperties = combined.filter((v,i,a)=>a.findIndex(t=>(t.id === v.id))===i);

        setAllProperties(uniqueProperties);
      } catch (error) {
        console.error("Error fetching properties:", error);
        setAllProperties(staticProperties);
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
  
  const hotDeals = filteredProperties.filter(p => p.isHotDeal);
  const forSale = filteredProperties.filter(p => p.type === 'sale');
  const forRent = filteredProperties.filter(p => p.type === 'rent');

  return (
    <div className="flex flex-col">
      <section className="relative py-24 md:py-40 bg-card overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-t from-background to-card opacity-70"></div>
         <div className="container mx-auto text-center relative z-10">
          <h1 className="text-5xl md:text-7xl font-black font-headline text-glow mb-4">
            Find Your Future Home
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto">
            Discover the finest selection of homes, apartments, and commercial spaces in Ganganagar. Your next chapter starts here.
          </p>
          <div className="mt-10 mx-auto max-w-2xl w-full">
            <div className="relative">
                <Search className="absolute left-6 top-1/2 -translate-y-1/2 h-6 w-6 text-muted-foreground" />
                <Input
                    type="search"
                    placeholder="Search by name, address, or type..."
                    className="w-full text-lg pl-16 h-16 rounded-full bg-background/50 focus:ring-accent focus:ring-2"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                />
            </div>
          </div>
        </div>
      </section>

      {loading ? (
         <div className="container py-20">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                {[...Array(8)].map((_, i) => <PropertyCardSkeleton key={i} />)}
            </div>
         </div>
      ) : (
        <>
        {hotDeals.length > 0 && (
          <section className="py-20 bg-background">
            <div className="container mx-auto">
              <h2 className="text-4xl font-bold font-headline mb-12 relative text-center after:content-[''] after:absolute after:w-24 after:h-0.5 after:bg-primary after:left-1/2 after:-translate-x-1/2 after:bottom-[-1rem]">
                Today's<span className="text-primary"> Hot Deals</span>
              </h2>
              <Carousel
                opts={{
                  align: "start",
                  loop: hotDeals.length > 3,
                }}
                className="w-full"
              >
                <CarouselContent className="-ml-4">
                  {hotDeals.map((property) => (
                    <CarouselItem key={property.id} className="md:basis-1/2 lg:basis-1/3 xl:basis-1/4 pl-4">
                        <PropertyCard property={property} />
                    </CarouselItem>
                  ))}
                </CarouselContent>
                <CarouselPrevious className="ml-20 hidden md:inline-flex" />
                <CarouselNext className="mr-20 hidden md:inline-flex" />
              </Carousel>
            </div>
          </section>
        )}

        <section id="listings" className="py-20 bg-card">
          <div className="container mx-auto">
             <h2 className="text-4xl font-bold font-headline mb-12 relative text-center after:content-[''] after:absolute after:w-24 after:h-0.5 after:bg-primary after:left-1/2 after:-translate-x-1/2 after:bottom-[-1rem]">
                Explore <span className="text-primary">Properties</span>
              </h2>
            <Tabs defaultValue="for-sale" className="w-full">
              <TabsList className="grid w-full max-w-md mx-auto grid-cols-2 h-12 rounded-full">
                <TabsTrigger value="for-sale" className="text-base rounded-full">For Sale ({forSale.length})</TabsTrigger>
                <TabsTrigger value="for-rent" className="text-base rounded-full">For Rent ({forRent.length})</TabsTrigger>
              </TabsList>
              
              const renderProperties = (properties: Property[]) => (
                 properties.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8 mt-12">
                    {properties.slice(0, 8).map((property) => (
                      <PropertyCard key={property.id} property={property} />
                    ))}
                  </div>
                ) : <p className="text-center mt-12 text-muted-foreground text-lg">No properties match your search.</p>
              );

              <TabsContent value="for-sale" id="for-sale">
                {renderProperties(forSale)}
              </TabsContent>
              <TabsContent value="for-rent" id="for-rent">
                {renderProperties(forRent)}
              </TabsContent>
            </Tabs>
            {filteredProperties.length > 8 && (
              <div className="text-center mt-16">
                <Button size="lg" className="rounded-full font-bold text-lg hover:scale-105 transition-transform duration-300 hover:accent-glow">
                  View All Properties
                  <MoveRight className="ml-2 h-5 w-5" />
                </Button>
              </div>
            )}
          </div>
        </section>
        </>
      )}
    </div>
  );
}
