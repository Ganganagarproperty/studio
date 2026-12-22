
'use client';

import { useEffect, useState, useTransition, useCallback } from 'react';
import { useAppStore } from '@/hooks/use-app-store';
import type { Property } from '@/lib/types';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Trash2, AlertTriangle, PlusCircle, Edit, Loader2, Clock, CheckCircle, XCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { deletePropertyAction, getMyProperties } from '@/lib/actions';
import { useTranslation } from '@/hooks/use-translation';
import Image from 'next/image';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

const MyPropertiesSkeleton = () => (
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

const StatusBadge = ({ status }: { status: Property['status']}) => {
    const statusMap = {
        pending: {
            icon: Clock,
            label: 'Pending',
            className: 'bg-amber-500/20 text-amber-500 border-amber-500/30'
        },
        approved: {
            icon: CheckCircle,
            label: 'Approved',
            className: 'bg-green-500/20 text-green-500 border-green-500/30'
        },
        declined: {
            icon: XCircle,
            label: 'Declined',
            className: 'bg-red-500/20 text-red-500 border-red-500/30'
        }
    }
    const currentStatus = statusMap[status] || statusMap.pending;
    const Icon = currentStatus.icon;
    return (
        <Badge variant="outline" className={cn("capitalize text-xs", currentStatus.className)}>
            <Icon className="mr-1 h-3 w-3" />
            {currentStatus.label}
        </Badge>
    );
};

export default function MyPropertiesPage() {
    const { user } = useAppStore();
    const { toast } = useToast();
    const { t } = useTranslation();
    const [properties, setProperties] = useState<Property[]>([]);
    const [loading, setLoading] = useState(true);
    const [isDeleting, startDeletingTransition] = useTransition();
    const [propertyToDelete, setPropertyToDelete] = useState<string | null>(null);

    useEffect(() => {
        if (!user) {
            setLoading(false);
            return;
        }

        const fetchProperties = async () => {
            setLoading(true);
            const userProperties = await getMyProperties(user.uid);
            setProperties(userProperties);
            setLoading(false);
        };

        fetchProperties();
    }, [user]);

    const handleDeleteProperty = useCallback(async () => {
        if (!propertyToDelete || !user) return;

        startDeletingTransition(async () => {
            const result = await deletePropertyAction(propertyToDelete, user.uid);
            if (result.error) {
                toast({ variant: "destructive", title: "Deletion Failed", description: result.error });
            } else {
                toast({ title: "Success", description: result.success });
                setProperties(prev => prev.filter(p => p.id !== propertyToDelete));
            }
            setPropertyToDelete(null);
        });
    }, [propertyToDelete, user, toast]);
    
    if (!user && !loading) {
        return (
             <div className="container py-24 flex justify-center items-center">
                <div className="text-center py-20 px-10 bg-card rounded-lg flex flex-col items-center border border-dashed border-border max-w-2xl">
                     <h1 className="text-3xl md:text-4xl font-bold font-headline mb-4">{t('accessRestricted')}</h1>
                    <p className="text-muted-foreground mb-8">{t('loginToViewMyProperties')}</p>
                    <Button asChild size="lg" className="rounded-full font-bold">
                      <Link href="/login">{t('loginToContinue')}</Link>
                    </Button>
                </div>
            </div>
        );
    }
    
    if (loading) {
        return <MyPropertiesSkeleton />;
    }

    const pageTitle = <>{t('my')} <span className="text-primary">{t('properties')}</span></>;

    return (
        <div className="container py-12">
            <h1 className="text-3xl md:text-4xl font-bold font-headline mb-12 relative text-center after:content-[''] after:absolute after:w-16 md:after:w-24 after:h-0.5 after:bg-primary after:left-1/2 after:-translate-x-1/2 after:bottom-[-1rem]">{pageTitle}</h1>

            <AlertDialog open={!!propertyToDelete} onOpenChange={(isOpen) => !isOpen && setPropertyToDelete(null)}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                    <AlertDialogTitle className="flex items-center gap-2">
                        <AlertTriangle className="text-destructive" /> {t('deleteDialogTitle')}
                    </AlertDialogTitle>
                    <AlertDialogDescription>
                        {t('deleteDialogDesc')}
                    </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                    <AlertDialogCancel disabled={isDeleting}>{t('cancel')}</AlertDialogCancel>
                    <AlertDialogAction onClick={handleDeleteProperty} disabled={isDeleting} className="bg-destructive hover:bg-destructive/90">
                        {isDeleting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        {isDeleting ? t('deleting') : t('yesDeleteProperty')}
                    </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
            
            <div className="max-w-4xl mx-auto space-y-6">
                {properties.length > 0 ? (
                    properties.map(property => (
                        <Card key={property.id} className="flex flex-col sm:flex-row items-center justify-between p-4 gap-4">
                           <div className="flex items-center gap-4 flex-grow w-full">
                                <Link href={`/property/${property.id}`} className="flex-shrink-0 relative w-20 h-20 sm:w-[100px] sm:h-[100px]">
                                    <Image 
                                        src={property.images[0]} 
                                        alt={property.title}
                                        fill
                                        sizes="100px"
                                        className="rounded-md object-cover"
                                    />
                                </Link>
                                <div className="flex-grow">
                                    <div className="flex items-center gap-2 mb-1">
                                       <StatusBadge status={property.status} />
                                    </div>
                                    <Link href={`/property/${property.id}`}>
                                        <h3 className="font-bold font-headline text-base sm:text-lg hover:text-primary transition-colors">{property.title}</h3>
                                    </Link>
                                    <p className="text-xs sm:text-sm text-muted-foreground">{property.address}</p>
                                    <p className="text-lg font-bold text-accent mt-1">{property.priceOnRequest ? 'Ask' : `₹${property.price.toLocaleString('en-IN')}`}</p>
                                </div>
                           </div>
                           <div className="flex-shrink-0 w-full sm:w-auto flex items-center justify-end gap-2">
                               <Button asChild variant="secondary" size="sm">
                                    <Link href={`/my-properties/edit/${property.id}`}>
                                        <Edit className="mr-2 h-4 w-4" />
                                        {t('edit')}
                                    </Link>
                                </Button>
                                <Button variant="destructive" size="sm" onClick={() => setPropertyToDelete(property.id)}>
                                    <Trash2 className="mr-2 h-4 w-4" />
                                    {t('delete')}
                                </Button>
                           </div>
                        </Card>
                    ))
                ) : (
                    <div className="text-center py-20 bg-card rounded-lg flex flex-col items-center border border-dashed border-border">
                        <h2 className="text-2xl md:text-3xl font-headline font-bold mb-2">{t('noPropertiesListed')}</h2>
                        <p className="text-muted-foreground mb-6 max-w-sm">{t('noPropertiesListedDesc')}</p>
                        <Button asChild size="lg" className="rounded-full font-bold">
                            <Link href="/upload"><PlusCircle className="mr-2"/>{t('listProperty')}</Link>
                        </Button>
                    </div>
                )}
            </div>
        </div>
    );
}
