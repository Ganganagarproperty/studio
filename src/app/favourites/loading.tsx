import { PropertyCardSkeleton } from '@/components/PropertyCardSkeleton';
import { Skeleton } from '@/components/ui/skeleton';

export default function FavouritesLoading() {
    return (
        <div className="container py-12">
            <Skeleton className="h-10 w-64 mx-auto mb-12" />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                {[...Array(4)].map((_, i) => <PropertyCardSkeleton key={i} />)}
            </div>
        </div>
    )
}
