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
        
        // Sort by creation date descending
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
      {/* Hero Section */}
      <section className="py-20 md:py-32 bg-card">
        <div className="container mx-auto text-center">
          <h1 className="text-4xl md:text-6xl font-bold font-headline text-primary mb-4">
            Find Your Dream Property
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto">
            Discover the finest selection of homes, apartments, and commercial spaces in Ganganagar. Your next chapter starts here.
          </p>
          <div className="mt-8 mx-auto max-w-2xl w-full">
            <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                    type="search"
                    placeholder="Search by name, address, or type..."
                    className="w-full text-lg pl-12 h-14"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                />
            </div>
          </div>
          <div className="mt-6 flex justify-center gap-4">
            <Button size="lg" variant="outline" asChild>
              <Link href="/upload">List Your Property</Link>
            </Button>
          </div>
        </div>
      </section>

      {loading ? (
         <div className="container py-16">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(6)].map((_, i) => <PropertyCardSkeleton key={i} />)}
            </div>
         </div>
      ) : (
        <>
        {hotDeals.length > 0 && (
          <section className="py-16">
            <div className="container mx-auto">
              <h2 className="text-3xl font-bold text-center font-headline mb-8">
                Today's Hot Deals
              </h2>
              <Carousel
                opts={{
                  align: "start",
                  loop: hotDeals.length > 2,
                }}
                className="w-full"
              >
                <CarouselContent>
                  {hotDeals.map((property) => (
                    <CarouselItem key={property.id} className="md:basis-1/2 lg:basis-1/3">
                      <div className="p-1">
                        <PropertyCard property={property} />
                      </div>
                    </CarouselItem>
                  ))}
                </CarouselContent>
                <CarouselPrevious className="ml-14" />
                <CarouselNext className="mr-14" />
              </Carousel>
            </div>
          </section>
        )}

        {/* Listings Section */}
        <section id="listings" className="py-16 bg-card">
          <div className="container mx-auto">
            <h2 className="text-3xl font-bold text-center font-headline mb-8">
              Explore Properties
            </h2>
            <Tabs defaultValue="for-sale" className="w-full">
              <TabsList className="grid w-full max-w-md mx-auto grid-cols-2">
                <TabsTrigger value="for-sale">For Sale ({forSale.length})</TabsTrigger>
                <TabsTrigger value="for-rent">For Rent ({forRent.length})</TabsTrigger>
              </TabsList>
              <TabsContent value="for-sale" id="for-sale">
                {forSale.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
                    {forSale.slice(0, 6).map((property) => (
                      <PropertyCard key={property.id} property={property} />
                    ))}
                  </div>
                ) : <p className="text-center mt-8 text-muted-foreground">No properties for sale match your search.</p>}
              </TabsContent>
              <TabsContent value="for-rent" id="for-rent">
                {forRent.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
                    {forRent.slice(0, 6).map((property) => (
                      <PropertyCard key={property.id} property={property} />
                    ))}
                  </div>
                ) : <p className="text-center mt-8 text-muted-foreground">No properties for rent match your search.</p>}
              </TabsContent>
            </Tabs>
            {filteredProperties.length > 6 && (
              <div className="text-center mt-12">
                <Button variant="outline" size="lg">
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
