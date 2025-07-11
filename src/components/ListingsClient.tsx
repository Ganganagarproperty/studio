
'use client';

import { useState, useMemo, type FC, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { PropertyCard } from '@/components/PropertyCard';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Search, ListRestart, Filter } from 'lucide-react';
import type { Property } from '@/lib/types';
import { Label } from './ui/label';
import { Switch } from './ui/switch';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetFooter,
  SheetClose,
} from '@/components/ui/sheet';
import { ScrollArea } from './ui/scroll-area';
import { useTranslation } from '@/hooks/use-translation';

interface ListingsClientProps {
  initialProperties: Property[];
}

const propertyTypes = [
  'all',
  'Apartment',
  'House',
  'Villa',
  'Land',
  'Plot',
  'Office Space',
  'Shop/Retail',
  'Warehouse',
  'Farm House',
  'PG/Hostel For Girls',
  'PG/Hostel For Boys',
];

const MAX_PRICE = 100000000; // 10 Crore

export const ListingsClient: FC<ListingsClientProps> = ({
  initialProperties,
}) => {
  const searchParams = useSearchParams();
  const { t } = useTranslation();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [listingType, setListingType] = useState(
    searchParams.get('type') || 'all'
  );
  const [propertyType, setPropertyType] = useState(
    searchParams.get('propertyType') || 'all'
  );
  
  // This state is now the "active" filter
  const [priceRange, setPriceRange] = useState<[number, number]>([0, MAX_PRICE]);
  // This state holds the temporary values from the sheet's inputs
  const [tempPriceRange, setTempPriceRange] = useState<[number, number]>([0, MAX_PRICE]);

  const [bedrooms, setBedrooms] = useState('any');
  const [sortBy, setSortBy] = useState('newest');
  const [isHotDeal, setIsHotDeal] = useState(
    searchParams.get('hotDeal') === 'true'
  );
  
  useEffect(() => {
    setListingType(searchParams.get('type') || 'all');
    setPropertyType(searchParams.get('propertyType') || 'all');
    setIsHotDeal(searchParams.get('hotDeal') === 'true');
    const newPriceRange: [number, number] = [0, MAX_PRICE];
    setPriceRange(newPriceRange);
    setTempPriceRange(newPriceRange);
  }, [searchParams]);

  const filteredAndSortedProperties = useMemo(() => {
    let filtered = initialProperties.filter((property) => {
      const searchMatch =
        searchQuery.toLowerCase() === '' ||
        property.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        property.address.toLowerCase().includes(searchQuery.toLowerCase());

      const listingTypeMatch =
        listingType === 'all' || property.type === listingType;
      const propertyTypeMatch =
        propertyType === 'all' || property.propertyType === propertyType;
      
      const minPrice = priceRange[0] || 0;
      const maxPrice = priceRange[1] || MAX_PRICE;
      const priceMatch = property.price >= minPrice && property.price <= maxPrice;

      const bedroomsMatch =
        bedrooms === 'any' || property.bedrooms >= parseInt(bedrooms, 10);
      const hotDealMatch = !isHotDeal || property.isHotDeal;

      return (
        searchMatch &&
        listingTypeMatch &&
        propertyTypeMatch &&
        priceMatch &&
        bedroomsMatch &&
        hotDealMatch
      );
    });

    switch (sortBy) {
      case 'price-asc':
        filtered.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        filtered.sort((a, b) => b.price - a.price);
        break;
      case 'newest':
      default:
         filtered.sort((a, b) => {
            const dateA = new Date(a.createdAt || 0).getTime();
            const dateB = new Date(b.createdAt || 0).getTime();
            if (dateB !== dateA) return dateB - dateA;
            // Stable sort using ID as a tie-breaker
            return a.id.localeCompare(b.id);
        });
        break;
    }

    return filtered;
  }, [
    searchQuery,
    listingType,
    propertyType,
    priceRange, // Filtering now depends on priceRange, not tempPriceRange
    bedrooms,
    sortBy,
    isHotDeal,
    initialProperties,
  ]);

  const resetFilters = () => {
    setSearchQuery('');
    setListingType('all');
    setPropertyType('all');
    const newPriceRange: [number, number] = [0, MAX_PRICE];
    setPriceRange(newPriceRange);
    setTempPriceRange(newPriceRange);
    setBedrooms('any');
    setSortBy('newest');
    setIsHotDeal(false);
  };

  const applyPriceFilter = () => {
    setPriceRange(tempPriceRange);
  };

  const handleMinPriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setTempPriceRange(prev => [value === '' ? 0 : Number(value), prev[1]]);
  };
  
  const handleMaxPriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setTempPriceRange(prev => [prev[0], value === '' ? MAX_PRICE : Number(value)]);
  };

  const Filters = () => (
    <div className="space-y-6">
      <div className="grid gap-2">
        <Label>{t('listingType')}</Label>
        <Select value={listingType} onValueChange={setListingType}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('all')}</SelectItem>
            <SelectItem value="sale">{t('forSale')}</SelectItem>
            <SelectItem value="rent">{t('forRent')}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid gap-2">
        <Label>{t('propertyType')}</Label>
        <Select value={propertyType} onValueChange={setPropertyType}>
          <SelectTrigger>
            <SelectValue placeholder={t('selectType')} />
          </SelectTrigger>
          <SelectContent>
            {propertyTypes.map((type) => (
              <SelectItem key={type} value={type} className="capitalize">
                {type === 'all' ? t('all') : type}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid gap-2">
        <Label>{t('bedrooms')}</Label>
        <Select value={bedrooms} onValueChange={setBedrooms}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="any">{t('any')}</SelectItem>
            <SelectItem value="1">1+</SelectItem>
            <SelectItem value="2">2+</SelectItem>
            <SelectItem value="3">3+</SelectItem>
            <SelectItem value="4">4+</SelectItem>
            <SelectItem value="5">5+</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid gap-2">
        <Label>{t('sortBy')}</Label>
        <Select value={sortBy} onValueChange={setSortBy}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="newest">{t('newest')}</SelectItem>
            <SelectItem value="price-asc">{t('priceAsc')}</SelectItem>
            <SelectItem value="price-desc">{t('priceDesc')}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid gap-4">
        <Label>{t('priceRange')}</Label>
        <div className="grid grid-cols-2 gap-4">
          <div className="grid gap-2">
            <Label htmlFor="min-price" className="text-sm text-muted-foreground">Min Price</Label>
            <Input 
              id="min-price"
              type="number"
              placeholder="e.g., 0"
              value={tempPriceRange[0] === 0 && !document.activeElement?.id.includes('min-price') ? '' : tempPriceRange[0]}
              onChange={handleMinPriceChange}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="max-price" className="text-sm text-muted-foreground">Max Price</Label>
            <Input 
              id="max-price"
              type="number"
              placeholder="e.g., 8000000"
              value={tempPriceRange[1] === MAX_PRICE ? '' : tempPriceRange[1]}
              onChange={handleMaxPriceChange}
            />
          </div>
        </div>
      </div>

      <div className="flex items-center space-x-3 pt-2">
        <Switch
          id="hot-deals-sheet"
          checked={isHotDeal}
          onCheckedChange={setIsHotDeal}
        />
        <Label
          htmlFor="hot-deals-sheet"
          className="text-base font-semibold text-primary cursor-pointer"
        >
          {t('showHotDealsOnly')}
        </Label>
      </div>
    </div>
  );

  return (
    <div className="container py-12">
      <div className="text-center mb-12">
        <h1 className="text-3xl md:text-4xl font-bold font-headline mb-2">
          {t('exploreAllProperties')}
        </h1>
        <p className="text-muted-foreground">
          {t('findYourNextHome')}
        </p>
      </div>

      <div className="sticky top-[81px] z-40 bg-background/90 backdrop-blur-sm mb-8 py-4">
        <div className="flex gap-4">
          <div className="relative flex-grow">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              id="search"
              type="search"
              placeholder={t('searchPlaceholder')}
              className="w-full pl-10 h-12 text-base"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" className="h-12 w-12 flex-shrink-0" onClick={() => setTempPriceRange(priceRange)}>
                <Filter className="h-5 w-5" />
                <span className="sr-only">{t('openFilters')}</span>
              </Button>
            </SheetTrigger>
            <SheetContent>
              <SheetHeader>
                <SheetTitle>{t('filterProperties')}</SheetTitle>
              </SheetHeader>
              <ScrollArea className="h-[calc(100%-8rem)] pr-6">
                <div className="py-6">
                  <Filters />
                </div>
              </ScrollArea>
              <SheetFooter className="flex-row sm:flex-row gap-2 pt-4 border-t">
                <Button onClick={resetFilters} variant="secondary" className="w-full">
                    <ListRestart className="mr-2 h-4 w-4" />
                    {t('reset')}
                </Button>
                <SheetClose asChild>
                  <Button type="button" className="w-full" onClick={applyPriceFilter}>{t('done')}</Button>
                </SheetClose>
              </SheetFooter>
            </SheetContent>
          </Sheet>
        </div>
      </div>

      {filteredAndSortedProperties.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {filteredAndSortedProperties.map((property) => (
            <PropertyCard key={property.id} property={property} />
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-card rounded-lg flex flex-col items-center border border-dashed border-border">
          <Search className="w-16 h-16 md:w-20 md:h-20 text-muted-foreground/30 mb-6" />
          <h2 className="text-2xl md:text-3xl font-headline font-bold mb-2">
            {t('noPropertiesFound')}
          </h2>
          <p className="text-muted-foreground mb-6 max-w-sm">
            {t('noPropertiesFoundDesc')}
          </p>
        </div>
      )}
    </div>
  );
};
