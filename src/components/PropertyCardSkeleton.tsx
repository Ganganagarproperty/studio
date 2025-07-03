import { Skeleton } from '@/components/ui/skeleton';

export const PropertyCardSkeleton = () => (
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
