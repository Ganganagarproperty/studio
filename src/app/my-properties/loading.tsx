import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

export default function MyPropertiesLoading() {
    return (
        <div className="container py-12">
            <Skeleton className="h-10 w-80 mx-auto mb-12" />
            <div className="max-w-4xl mx-auto space-y-6">
                {[...Array(3)].map((_, i) => (
                    <Card key={i} className="flex items-center justify-between p-4">
                        <div className="flex items-center gap-4">
                            <Skeleton className="h-20 w-20 rounded-md" />
                            <div className="space-y-2">
                                <Skeleton className="h-6 w-64" />
                                <Skeleton className="h-4 w-48" />
                            </div>
                        </div>
                        <Skeleton className="h-10 w-24" />
                    </Card>
                ))}
            </div>
        </div>
    );
}
