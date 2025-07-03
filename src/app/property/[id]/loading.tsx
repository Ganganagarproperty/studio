import { Card } from '@/components/ui/card';
import { PropertyCardSkeleton } from '@/components/PropertyCardSkeleton';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';

export default function PropertyDetailsLoading() {
    return (
        <div className="bg-background">
            <div className="container py-12 md:py-20">
                <div className="grid md:grid-cols-5 gap-8 lg:gap-12">
                    <div className="md:col-span-3">
                        <Skeleton className="w-full aspect-video rounded-lg" />
                    </div>
                    <div className="md:col-span-2">
                         <Card className="h-full flex flex-col p-6 space-y-6">
                            <div className='space-y-3'>
                                <Skeleton className="h-5 w-1/4" />
                                <Skeleton className="h-8 w-3/4" />
                                <Skeleton className="h-5 w-1/2" />
                            </div>
                            <Skeleton className="h-10 w-1/3 mt-4" />
                            <Separator />
                            <div className="grid grid-cols-3 gap-4 text-center">
                                <Skeleton className="h-20 w-full rounded-md" />
                                <Skeleton className="h-20 w-full rounded-md" />
                                <Skeleton className="h-20 w-full rounded-md" />
                            </div>
                            <div className="mt-auto pt-4">
                               <Skeleton className="h-12 w-full rounded-full" />
                            </div>
                        </Card>
                    </div>
                </div>
                <div className="grid md:grid-cols-5 gap-8 lg:gap-12 mt-12">
                     <div className="md:col-span-3">
                        <Card className="p-6 space-y-4">
                            <Skeleton className="h-8 w-1/2" />
                            <Skeleton className="h-5 w-full" />
                            <Skeleton className="h-5 w-full" />
                            <Skeleton className="h-5 w-4/5" />
                        </Card>
                    </div>
                    <div className="md:col-span-2">
                        <Card className="p-6 space-y-4">
                            <Skeleton className="h-8 w-1/2" />
                            <Skeleton className="h-5 w-full" />
                            <Skeleton className="h-5 w-full" />
                            <Skeleton className="h-5 w-4/5" />
                        </Card>
                    </div>
                </div>

                 <div className="mt-20">
                    <Skeleton className="h-10 w-1/3 mx-auto mb-12" />
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                        {[...Array(4)].map((_, i) => <PropertyCardSkeleton key={i} />)}
                    </div>
                </div>
            </div>
        </div>
    );
};
