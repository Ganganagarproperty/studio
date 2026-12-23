
'use client';

import { useState, useMemo, type FC, useEffect, useTransition } from 'react';
import { useSearchParams } from 'next/navigation';
import { PropertyCard } from '@/components/PropertyCard';
import { sharedImageKeys } from '@/lib/property-image';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Search, ListRestart, SlidersHorizontal, Loader2, ChevronDown, FileText } from 'lucide-react';
import type { Property, NewLaunch } from '@/lib/types';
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
import { getProperties } from '@/lib/actions';
import { NewLaunchCard } from './NewLaunchCard';
import { Separator } from './ui/separator';
import Link from 'next/link';

interface ListingsClientProps {
  initialProperties: Property[];
  initialNewLaunches: NewLaunch[];
  initialLastVisible: string | null;
  pageSize: number;
  initialSharedImages?: string[];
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

const priceRanges = [
  { value: 'any', label: 'Any Price' },
  { value: '0-2000000', label: 'Under ₹20 Lakh' },
  { value: '2000000-5000000', label: '₹20 Lakh - ₹50 Lakh' },
  { value: '5000000-10000000', label: '₹50 Lakh - ₹1 Crore' },
  { value: '10000000-20000000', label: '₹1 Crore - ₹2 Crore' },
  { value: '20000000-50000000', label: '₹2 Crore - ₹5 Crore' },
  { value: '50000001-999999999', label: 'Over ₹5 Crore' },
];

export const ListingsClient: FC<ListingsClientProps> = ({
  initialProperties,
  initialNewLaunches,
  initialLastVisible,
  pageSize,
  initialSharedImages
}) => {
  const searchParams = useSearchParams();
  const { t } = useTranslation();
  
  const [allProperties, setAllProperties] = useState<Property[]>(initialProperties);
  const [lastVisible, setLastVisible] = useState<string | null>(initialLastVisible);
  const [hasMore, setHasMore] = useState(!!initialLastVisible);
  
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
  const [listingType, setListingType] = useState(searchParams.get('type') || 'all');
  const [propertyType, setPropertyType] = useState(searchParams.get('propertyType') || 'all');
  const [priceRange, setPriceRange] = useState('any');
  const [bedrooms, setBedrooms] = useState('any');
  const [sortBy, setSortBy] = useState('newest');
  const [isHotDeal, setIsHotDeal] = useState(searchParams.get('hotDeal') === 'true');
  const [showAllNewLaunches, setShowAllNewLaunches] = useState(false);
  
  const [isLoadingMore, startLoadingMore] = useTransition();

  useEffect(() => {
    // When URL params change, reset filters and properties to reflect the new context
    const type = searchParams.get('type') || 'all';
    const propType = searchParams.get('propertyType') || 'all';
    const hotDeal = searchParams.get('hotDeal') === 'true';

    setListingType(type);
    setPropertyType(propType);
    setIsHotDeal(hotDeal);
    setAllProperties(initialProperties);
    setLastVisible(initialLastVisible);
    setHasMore(!!initialLastVisible);
    setShowAllNewLaunches(false);

  }, [searchParams, initialProperties, initialLastVisible]);

  const displayedNewLaunches = useMemo(() => {
    return showAllNewLaunches ? initialNewLaunches : initialNewLaunches.slice(0, 2);
  }, [showAllNewLaunches, initialNewLaunches]);


  const filteredAndSortedProperties = useMemo(() => {
    let propertiesToFilter = allProperties;

    let filtered = propertiesToFilter.filter((property) => {
      const searchMatch = searchQuery.toLowerCase() === '' || property.title.toLowerCase().includes(searchQuery.toLowerCase()) || property.address.toLowerCase().includes(searchQuery.toLowerCase());
      const listingTypeMatch = listingType === 'all' || property.type === listingType;
      const propertyTypeMatch = propertyType === 'all' || property.propertyType === propertyType;
      const priceMatch = priceRange === 'any' || (!property.priceOnRequest && property.price >= parseInt(priceRange.split('-')[0]) && property.price <= parseInt(priceRange.split('-')[1]));
      const bedroomsMatch = bedrooms === 'any' || property.bedrooms >= parseInt(bedrooms, 10);
      const hotDealMatch = !isHotDeal || property.isHotDeal;
      return searchMatch && listingTypeMatch && propertyTypeMatch && priceMatch && bedroomsMatch && hotDealMatch;
    });

    switch (sortBy) {
      case 'price-asc':
        // Ask for Price wali listings hamesha aakhir me
        filtered.sort((a, b) => (a.priceOnRequest ? 1 : 0) - (b.priceOnRequest ? 1 : 0) || a.price - b.price);
        break;
      case 'price-desc':
        filtered.sort((a, b) => (a.priceOnRequest ? 1 : 0) - (b.priceOnRequest ? 1 : 0) || b.price - a.price);
        break;
      case 'newest':
      default:
         filtered.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
        break;
    }

    return filtered;
  }, [searchQuery, listingType, propertyType, priceRange, bedrooms, sortBy, isHotDeal, allProperties]);
  
  const handleLoadMore = () => {
    if (!hasMore || isLoadingMore) return;

    startLoadingMore(async () => {
      const { properties: newProperties, lastVisible: newLastVisible } = await getProperties(pageSize, lastVisible);
      
      const uniqueNewProperties = newProperties.filter(
        (newProp) => !allProperties.some((existingProp) => existingProp.id === newProp.id)
      );

      setAllProperties((prev) => [...prev, ...uniqueNewProperties]);
      setLastVisible(newLastVisible);
      setHasMore(!!newLastVisible);
    });
  };

  const applyFilters = () => {
    // Client-side filtering is complex with pagination. We are letting the memoized filter handle the currently loaded set.
    // For a true backend filter, you'd trigger a re-fetch here with filter params.
  };

  const resetFilters = () => {
    setSearchQuery('');
    setListingType(searchParams.get('type') || 'all');
    setPropertyType(searchParams.get('propertyType') || 'all');
    setPriceRange('any');
    setBedrooms('any');
    setSortBy('newest');
    setIsHotDeal(searchParams.get('hotDeal') === 'true');
  };
  
  const Filters = () => (
    <div className="space-y-6">
      <div className="grid gap-2">
        <Label>{t('listingType')}</Label>
        <Select value={listingType} onValueChange={setListingType}>
          <SelectTrigger><SelectValue /></SelectTrigger>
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
          <SelectTrigger><SelectValue placeholder={t('selectType')} /></SelectTrigger>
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
        <Label>{t('priceRange')}</Label>
        <Select value={priceRange} onValueChange={setPriceRange}>
          <SelectTrigger><SelectValue placeholder="Select a price range" /></SelectTrigger>
          <SelectContent>
            {priceRanges.map((range) => (
              <SelectItem key={range.value} value={range.value}>
                {range.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid gap-2">
        <Label>{t('bedrooms')}</Label>
        <Select value={bedrooms} onValueChange={setBedrooms}>
          <SelectTrigger><SelectValue /></SelectTrigger>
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
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="newest">{t('newest')}</SelectItem>
            <SelectItem value="price-asc">{t('priceAsc')}</SelectItem>
            <SelectItem value="price-desc">{t('priceDesc')}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="flex items-center space-x-3 pt-2">
        <Switch id="hot-deals-sheet" checked={isHotDeal} onCheckedChange={setIsHotDeal} />
        <Label htmlFor="hot-deals-sheet" className="text-base font-semibold text-primary cursor-pointer">{t('showHotDealsOnly')}</Label>
      </div>
    </div>
  );

  return (
    <div className="container py-8 md:py-12">
      <div className="text-center mb-8 md:mb-12">
        <h1 className="text-3xl md:text-4xl font-bold font-headline mb-2">{t('exploreAllProperties')}</h1>
        <p className="text-muted-foreground text-sm md:text-base">{t('findYourNextHome')}</p>
      </div>

      <div className="sticky top-[81px] z-40 bg-background/90 backdrop-blur-sm mb-8 py-4">
        <div className="flex gap-2 sm:gap-4 items-start">
          <div className="relative flex-grow">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input id="search" type="search" placeholder={t('searchPlaceholder')} className="w-full pl-10 h-12 text-sm sm:text-base" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
          </div>
          <div className="flex flex-col items-center gap-1">
            <Button asChild variant="secondary" className="h-12 flex-shrink-0 px-3 sm:px-4">
              <Link href="/requirements" className="flex items-center">
                <FileText className="h-5 w-5 sm:mr-2" />
                <span className="hidden sm:inline">Post Requirement</span>
              </Link>
            </Button>
             <span className="text-xs text-muted-foreground sm:hidden">Requirement</span>
          </div>
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" className="h-12 w-12 flex-shrink-0">
                <SlidersHorizontal className="h-5 w-5" />
                <span className="sr-only">{t('openFilters')}</span>
              </Button>
            </SheetTrigger>
            <SheetContent className="w-full max-w-xs sm:max-w-sm">
              <SheetHeader><SheetTitle>{t('filterProperties')}</SheetTitle></SheetHeader>
              <ScrollArea className="h-[calc(100%-8rem)] pr-6">
                <div className="py-6"><Filters /></div>
              </ScrollArea>
              <SheetFooter className="flex-row sm:flex-row gap-2 pt-4 border-t">
                <Button onClick={resetFilters} variant="secondary" className="w-full"><ListRestart className="mr-2 h-4 w-4" />{t('reset')}</Button>
                <SheetClose asChild><Button type="button" className="w-full" onClick={applyFilters}>{t('done')}</Button></SheetClose>
              </SheetFooter>
            </SheetContent>
          </Sheet>
        </div>
      </div>
      
      {initialNewLaunches.length > 0 && (
          <div className='mb-12'>
              <h2 className="text-2xl font-bold font-headline mb-6 text-center">New Launches & Featured Projects</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
                  {displayedNewLaunches.map(launch => (
                      <NewLaunchCard key={launch.id} launch={launch} />
                  ))}
              </div>
              {initialNewLaunches.length > 2 && !showAllNewLaunches && (
                <div className="mt-8 text-center">
                    <Button onClick={() => setShowAllNewLaunches(true)} variant="outline">
                        Show All New Launches <ChevronDown className="ml-2 h-4 w-4" />
                    </Button>
                </div>
              )}
              <Separator className="my-12" />
          </div>
      )}


      {filteredAndSortedProperties.length > 0 ? (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 md:gap-8">
            {filteredAndSortedProperties.map((property) => (
              <PropertyCard key={property.id} property={property} sharedImages={new Set([...(initialSharedImages || []), ...sharedImageKeys(allProperties)])} />
            ))}
          </div>
          {hasMore && (
            <div className="mt-12 text-center">
              <Button onClick={handleLoadMore} disabled={isLoadingMore} size="lg">
                {isLoadingMore ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                {isLoadingMore ? 'Loading...' : 'Load More Properties'}
              </Button>
            </div>
          )}
        </>
      ) : (
        <div className="text-center py-16 sm:py-20 bg-card rounded-lg flex flex-col items-center border border-dashed border-border">
          <Search className="w-16 h-16 md:w-20 md:h-20 text-muted-foreground/30 mb-6" />
          <h2 className="text-2xl md:text-3xl font-headline font-bold mb-2">{t('noPropertiesFound')}</h2>
          <p className="text-muted-foreground mb-6 max-w-sm px-4">{t('noPropertiesFoundDesc')}</p>
        </div>
      )}
    </div>
  );
};
