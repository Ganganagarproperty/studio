import { properties } from '@/lib/data';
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
import { MoveRight } from 'lucide-react';

export default function Home() {
  const hotDeals = properties.filter(p => p.isHotDeal);
  const forSale = properties.filter(p => p.type === 'sale');
  const forRent = properties.filter(p => p.type === 'rent');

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
          <div className="mt-8 flex justify-center gap-4">
            <Button size="lg" asChild>
              <Link href="#listings">Explore Listings</Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link href="/upload">List Your Property</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Hot Deals Section */}
      <section className="py-16">
        <div className="container mx-auto">
          <h2 className="text-3xl font-bold text-center font-headline mb-8">
            Today's Hot Deals
          </h2>
          <Carousel
            opts={{
              align: "start",
              loop: true,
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

      {/* Listings Section */}
      <section id="listings" className="py-16 bg-card">
        <div className="container mx-auto">
          <h2 className="text-3xl font-bold text-center font-headline mb-8">
            Explore Properties
          </h2>
          <Tabs defaultValue="for-sale" className="w-full">
            <TabsList className="grid w-full max-w-md mx-auto grid-cols-2">
              <TabsTrigger value="for-sale">For Sale</TabsTrigger>
              <TabsTrigger value="for-rent">For Rent</TabsTrigger>
            </TabsList>
            <TabsContent value="for-sale" id="for-sale">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
                {forSale.slice(0, 3).map((property) => (
                  <PropertyCard key={property.id} property={property} />
                ))}
              </div>
            </TabsContent>
            <TabsContent value="for-rent" id="for-rent">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
                {forRent.slice(0, 3).map((property) => (
                  <PropertyCard key={property.id} property={property} />
                ))}
              </div>
            </TabsContent>
          </Tabs>
           <div className="text-center mt-12">
            <Button variant="outline" size="lg">
              View All Properties
              <MoveRight className="ml-2 h-5 w-5" />
            </Button>
           </div>
        </div>
      </section>
    </div>
  );
}
