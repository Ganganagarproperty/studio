'use client';

import { useEffect, useState } from 'react';
import { useParams, notFound } from 'next/navigation';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { Property } from '@/lib/types';
import { UploadForm } from '@/components/UploadForm';
import { useTranslation } from '@/hooks/use-translation';
import { Skeleton } from '@/components/ui/skeleton';
import { Card } from '@/components/ui/card';

const EditPageSkeleton = () => (
    <div className="container py-12">
        <div className="max-w-4xl mx-auto">
            <Skeleton className="h-10 w-1/3 mb-2" />
            <Skeleton className="h-5 w-2/3 mb-8" />
            <Card className="p-8 space-y-8">
                <div className="grid md:grid-cols-2 gap-8">
                    <div className="space-y-8">
                        <Skeleton className="h-10 w-full" />
                        <Skeleton className="h-10 w-full" />
                        <Skeleton className="h-10 w-full" />
                    </div>
                    <div className="space-y-8">
                        <Skeleton className="h-10 w-full" />
                        <Skeleton className="h-10 w-full" />
                        <Skeleton className="h-10 w-full" />
                    </div>
                </div>
                <Skeleton className="h-20 w-full" />
                <Skeleton className="h-12 w-1/4 ml-auto" />
            </Card>
        </div>
    </div>
);

export default function EditPropertyPage() {
    const params = useParams<{ id: string }>();
    const { t } = useTranslation();
    const [property, setProperty] = useState<Property | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!params.id) {
            setLoading(false);
            return;
        }

        const fetchProperty = async () => {
            setLoading(true);
            try {
                const docRef = doc(db, 'properties', params.id as string);
                const docSnap = await getDoc(docRef);

                if (docSnap.exists()) {
                    setProperty({ id: docSnap.id, ...docSnap.data() } as Property);
                } else {
                    notFound();
                }
            } catch (error) {
                console.error("Error fetching property:", error);
                notFound();
            } finally {
                setLoading(false);
            }
        };

        fetchProperty();
    }, [params.id]);

    if (loading) {
        return <EditPageSkeleton />;
    }

    if (!property) {
        // This case is handled by notFound(), but as a fallback
        return notFound();
    }

    return (
        <div className="container py-12">
            <div className="max-w-4xl mx-auto">
                <h1 className="text-3xl md:text-4xl font-bold font-headline mb-2">{t('editProperty')}</h1>
                <p className="text-muted-foreground mb-8">{t('editPropertyDesc')}</p>
                <UploadForm propertyToEdit={property} />
            </div>
        </div>
    );
}
