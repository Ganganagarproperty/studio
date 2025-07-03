'use client';

import { useState, useMemo, type FC } from 'react';
import { useSearchParams } from 'next/navigation';
import { PropertyCard } from '@/components/PropertyCard';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Button } from '@/components/ui/button';
import { Search, ListRestart } from 'lucide-react';
import type { Property } from '@/lib/types';
import { Card } from './ui/card';
import { Label } from './ui/label';
import { Switch } from './ui/switch';

interface ListingsClientProps {
  initialProperties: Property[];
}

const MAX_PRICE = 10000000; // 1 Crore

const propertyTypes = [
  'all',
  'Apartment', 
  'House', 
  'Villa', 
  'Land', 
  'Office Space', 
  'Shop/Retail', 
  'Warehouse', 
  'Farm House', 
  'PG/Hostel For Girls', 
  'PG/Hostel For Boys'
];

export const ListingsClient: FC<ListingsClientProps> = ({ initialProperties }) => {
  const searchParams = useSearchParams();

  const [searchQuery, setSearchQuery] = useState('');
  const [listingType, setListingType] = useState(searchParams.get('type') || 'all');
  const [propertyType, setPropertyType] = useState(searchParams.get('propertyType') || 'all');
  const [priceRange, setPriceRange] = useState([0, MAX_PRICE]);
  const [bedrooms, setBedrooms] = useState('any');
  const [sortBy, setSortBy] = useState('newest');
  const [isHotDeal, setIsHotDeal] = useState(searchParams.get('hotDeal') === 'true');

  const filteredAndSortedProperties = useMemo(() => {
    let properties = initialProperties.filter(property => {
      const searchMatch = searchQuery.toLowerCase() === '' ||
        property.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        property.address.toLowerCase().includes(searchQuery.toLowerCase());
      
      const listingTypeMatch = listingType === 'all' || property.type === listingType;
      const propertyTypeMatch = propertyType === 'all' || property.propertyType === propertyType;
      const priceMatch = property.price >= priceRange[0] && property.price <= priceRange[1];
      const bedroomsMatch = bedrooms === 'any' || property.bedrooms >= parseInt(bedrooms, 10);
      const hotDealMatch = !isHotDeal || property.isHotDeal;
      
      return searchMatch && listingTypeMatch && propertyTypeMatch && priceMatch && bedroomsMatch && hotDealMatch;
    });

    switch (sortBy) {
        case 'price-asc':
            properties.sort((a, b) => a.price - b.price);
            break;
        case 'price-desc':
            properties.sort((a, b) => b.price - a.price);
            break;
        case 'newest':
        default:
            properties.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
            break;
    }

    return properties;
  }, [searchQuery, listingType, propertyType, priceRange, bedrooms, sortBy, isHotDeal, initialProperties]);

  const resetFilters = () => {
    setSearchQuery('');
    setListingType('all');
    setPropertyType('all');
    setPriceRange([0, MAX_PRICE]);
    setBedrooms('any');
    setSortBy('newest');
    setIsHotDeal(false);
  };

  return (
    <div className="container py-12">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold font-headline mb-2">Explore All Properties</h1>
        <p className="text-muted-foreground">Find your next home or investment from our complete collection of listings.</p>
      </div>

      <Card className="p-6 mb-12 lg:sticky top-[81px] z-40 bg-background/90 backdrop-blur-sm">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-end">
            <div className="lg:col-span-4">
                <Label htmlFor="search">Search</Label>
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input
                        id="search"
                        type="search"
                        placeholder="Search by name or address..."
                        className="w-full pl-10 h-12 text-base"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
            </div>

            <div className="grid gap-2">
                <Label>Listing Type</Label>
                <Select value={listingType} onValueChange={setListingType}>
                    <SelectTrigger className="h-11"><SelectValue /></SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All</SelectItem>
                        <SelectItem value="sale">For Sale</SelectItem>
                        <SelectItem value="rent">For Rent</SelectItem>
                    </SelectContent>
                </Select>
            </div>
            
            <div className="grid gap-2">
                <Label>Property Type</Label>
                <Select value={propertyType} onValueChange={setPropertyType}>
                    <SelectTrigger className="h-11"><SelectValue placeholder="Select type" /></SelectTrigger>
                    <SelectContent>
                        {propertyTypes.map(type => (
                            <SelectItem key={type} value={type} className="capitalize">{type}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            <div className="grid gap-2">
                <Label>Bedrooms</Label>
                <Select value={bedrooms} onValueChange={setBedrooms}>
                    <SelectTrigger className="h-11"><SelectValue /></SelectTrigger>
                    <SelectContent>
                        <SelectItem value="any">Any</SelectItem>
                        <SelectItem value="1">1+</SelectItem>
                        <SelectItem value="2">2+</SelectItem>
                        <SelectItem value="3">3+</SelectItem>
                        <SelectItem value="4">4+</SelectItem>
                        <SelectItem value="5">5+</SelectItem>
                    </SelectContent>
                </Select>
            </div>

             <div className="grid gap-2">
                <Label>Sort By</Label>
                <Select value={sortBy} onValueChange={setSortBy}>
                    <SelectTrigger className="h-11"><SelectValue /></SelectTrigger>
                    <SelectContent>
                        <SelectItem value="newest">Newest</SelectItem>
                        <SelectItem value="price-asc">Price: Low to High</SelectItem>
                        <SelectItem value="price-desc">Price: High to Low</SelectItem>
                    </SelectContent>
                </Select>
            </div>
        </div>
        <div className="grid gap-4 mt-6">
            <div className="flex justify-between items-center">
                <Label>Price Range</Label>
                <span className="font-semibold text-primary">
                    ₹{priceRange[0].toLocaleString('en-IN')} - ₹{priceRange[1].toLocaleString('en-IN')}{priceRange[1] === MAX_PRICE ? '+' : ''}
                </span>
            </div>
            <Slider
                value={priceRange}
                onValueChange={setPriceRange}
                max={MAX_PRICE}
                step={100000}
                className="w-full"
            />
        </div>
        <div className="mt-6 flex flex-col sm:flex-row justify-between items-center gap-4">
            <div className="flex items-center space-x-3 self-start sm:self-center">
                <Switch
                    id="hot-deals"
                    checked={isHotDeal}
                    onCheckedChange={setIsHotDeal}
                />
                <Label htmlFor="hot-deals" className="text-base font-semibold text-primary cursor-pointer">
                    Show Hot Deals Only
                </Label>
            </div>
            <Button onClick={resetFilters} variant="ghost" className="self-end sm:self-center">
                <ListRestart className="mr-2 h-4 w-4" />
                Reset Filters
            </Button>
        </div>
      </Card>
      
      {filteredAndSortedProperties.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {filteredAndSortedProperties.map(property => (
            <PropertyCard key={property.id} property={property} />
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-card rounded-lg flex flex-col items-center border border-dashed border-border">
          <Search className="w-20 h-20 text-muted-foreground/30 mb-6" />
          <h2 className="text-3xl font-headline font-bold mb-2">No Properties Found</h2>
          <p className="text-muted-foreground mb-6 max-w-sm">Try adjusting your search or filter criteria to find what you're looking for.</p>
        </div>
      )}
    </div>
  );
};
