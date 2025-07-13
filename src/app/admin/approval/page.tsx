
'use client';

import { useEffect, useState, useTransition } from 'react';
import { useAppStore } from '@/hooks/use-app-store';
import { getPendingProperties, updatePropertyStatusAction } from '@/lib/actions';
import type { Property } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, ShieldX, Check, X, CheckCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import Image from 'next/image';
import Link from 'next/link';

export default function ApprovalPage() {
    const { user, isPremium } = useAppStore();
    const { toast } = useToast();
    const [pendingProperties, setPendingProperties] = useState<Property[]>([]);
    const [loading, setLoading] = useState(true);
    const [isProcessing, startProcessing] = useTransition();

    useEffect(() => {
        if (isPremium) {
            getPendingProperties()
                .then(setPendingProperties)
                .finally(() => setLoading(false));
        } else {
            setLoading(false);
        }
    }, [isPremium]);

    const handleAction = (propertyId: string, status: 'approved' | 'declined') => {
        if (!user) return;
        startProcessing(async () => {
            const result = await updatePropertyStatusAction(propertyId, status, user.uid);
            if (result.error) {
                toast({ variant: 'destructive', title: 'Error', description: result.error });
            } else {
                toast({ title: 'Success', description: result.success });
                setPendingProperties(prev => prev.filter(p => p.id !== propertyId));
            }
        });
    };

    if (loading) {
        return (
            <div className="container py-12 text-center">
                <Loader2 className="h-8 w-8 animate-spin mx-auto" />
                <p className="mt-4 text-muted-foreground">Loading pending properties...</p>
            </div>
        );
    }

    if (!isPremium) {
        return (
            <div className="container py-24 flex justify-center items-center">
                <div className="text-center py-20 px-10 bg-card rounded-lg flex flex-col items-center border border-dashed border-border max-w-2xl">
                    <ShieldX className="w-16 h-16 md:w-20 md:h-20 text-destructive mb-6" />
                    <h1 className="text-3xl md:text-4xl font-bold font-headline mb-4">Access Denied</h1>
                    <p className="text-muted-foreground mb-8">This page is restricted to premium users only.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="container py-12">
            <h1 className="text-3xl md:text-4xl font-bold font-headline mb-12 relative text-center after:content-[''] after:absolute after:w-16 md:after:w-24 after:h-0.5 after:bg-primary after:left-1/2 after:-translate-x-1/2 after:bottom-[-1rem]">
                Property Approval Queue
            </h1>

            {pendingProperties.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {pendingProperties.map(property => (
                        <Card key={property.id} className="flex flex-col">
                            <CardHeader>
                                <CardTitle>{property.title}</CardTitle>
                                <CardDescription>{property.address}</CardDescription>
                            </CardHeader>
                            <CardContent className="flex-grow space-y-4">
                                <div className="relative w-full aspect-video">
                                    <Image src={property.images[0]} alt={property.title} fill className="rounded-md object-cover" />
                                </div>
                                <p className="text-lg font-bold text-primary">₹{property.price.toLocaleString('en-IN')}</p>
                                <p className="text-sm text-muted-foreground line-clamp-3">{property.description}</p>
                                <Button asChild variant="outline" size="sm">
                                    <Link href={`/property/${property.id}`} target="_blank">View Full Details</Link>
                                </Button>
                            </CardContent>
                            <CardFooter className="flex gap-4">
                                <Button
                                    onClick={() => handleAction(property.id, 'approved')}
                                    disabled={isProcessing}
                                    className="w-full bg-green-600 hover:bg-green-700"
                                >
                                    <Check className="mr-2 h-4 w-4" /> Approve
                                </Button>
                                <Button
                                    onClick={() => handleAction(property.id, 'declined')}
                                    disabled={isProcessing}
                                    variant="destructive"
                                    className="w-full"
                                >
                                    <X className="mr-2 h-4 w-4" /> Decline
                                </Button>
                            </CardFooter>
                        </Card>
                    ))}
                </div>
            ) : (
                <div className="text-center py-20 bg-card rounded-lg flex flex-col items-center border border-dashed border-border">
                    <CheckCircle className="w-16 h-16 md:w-20 md:h-20 text-green-500 mb-6" />
                    <h2 className="text-2xl md:text-3xl font-headline font-bold mb-2">All Caught Up!</h2>
                    <p className="text-muted-foreground">There are no pending properties to review.</p>
                </div>
            )}
        </div>
    );
}
