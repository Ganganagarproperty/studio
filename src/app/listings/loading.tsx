import { PropertyCardSkeleton } from '@/components/PropertyCardSkeleton';
import { Skeleton } from '@/components/ui/skeleton';

export default function ListingsLoading() {
  return (
    <div className="container py-12">
      <div className="text-center mb-12">
        <Skeleton className="h-10 w-3/4 mx-auto mb-2" />
        <Skeleton className="h-5 w-1/2 mx-auto" />
      </div>

      <div className="sticky top-[81px] z-40 bg-background/90 backdrop-blur-sm mb-8 py-4">
        <div className="flex gap-4">
          <Skeleton className="h-12 flex-grow" />
          <Skeleton className="h-12 w-12 flex-shrink-0" />
        </div>
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
        {[...Array(8)].map((_, i) => (
          <PropertyCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}
