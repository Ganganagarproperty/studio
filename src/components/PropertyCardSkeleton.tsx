import { Skeleton } from '@/components/ui/skeleton';

export const PropertyCardSkeleton = () => (
    <div className="overflow-hidden rounded-2xl border border-primary/25 bg-card">
      <Skeleton className="w-full aspect-[16/10] rounded-none" />
      <div className="p-4 space-y-3">
        <Skeleton className="h-8 w-1/2" />
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="h-4 w-4/5" />
        <div className="flex gap-2.5 pt-1">
          <Skeleton className="h-10 flex-1 rounded-xl" />
          <Skeleton className="h-10 flex-1 rounded-xl" />
        </div>
      </div>
    </div>
  );
