import { PropertyCardSkeleton } from '@/components/PropertyCardSkeleton';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

export default function ListingsLoading() {
  return (
    <div className="container py-12">
      <div className="text-center mb-12">
        <Skeleton className="h-10 w-3/4 mx-auto mb-2" />
        <Skeleton className="h-5 w-1/2 mx-auto" />
      </div>

      <Card className="p-6 mb-12 sticky top-[81px] z-40 bg-background/90 backdrop-blur-sm">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-end">
            <div className="lg:col-span-4">
                <Skeleton className="h-6 w-20 mb-2" />
                <Skeleton className="h-12 w-full" />
            </div>

            <div className="grid gap-2">
                <Skeleton className="h-6 w-24" />
                <Skeleton className="h-11 w-full" />
            </div>
            
            <div className="grid gap-2">
                <Skeleton className="h-6 w-28" />
                <Skeleton className="h-11 w-full" />
            </div>

            <div className="grid gap-2">
                <Skeleton className="h-6 w-24" />
                <Skeleton className="h-11 w-full" />
            </div>

             <div className="grid gap-2">
                <Skeleton className="h-6 w-20" />
                <Skeleton className="h-11 w-full" />
            </div>
        </div>
        <div className="grid gap-4 mt-6">
            <div className="flex justify-between items-center">
                <Skeleton className="h-6 w-28" />
                <Skeleton className="h-6 w-40" />
            </div>
            <Skeleton className="h-5 w-full" />
        </div>
        <div className="mt-6 text-right">
             <Skeleton className="h-10 w-36 ml-auto" />
        </div>
      </Card>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
        {[...Array(8)].map((_, i) => (
          <PropertyCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}
