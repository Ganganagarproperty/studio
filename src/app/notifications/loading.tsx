import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

export default function NotificationsLoading() {
    return (
        <div className="container py-12">
            <Skeleton className="h-10 w-80 mx-auto mb-12" />
            <div className="max-w-3xl mx-auto space-y-8">
                {[...Array(3)].map((_, i) => (
                    <Card key={i}>
                        <CardHeader>
                            <Skeleton className="h-4 w-1/4" />
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <Skeleton className="h-32 w-full" />
                             <Skeleton className="h-6 w-full" />
                             <Skeleton className="h-6 w-3/4" />
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    );
}
