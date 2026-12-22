
'use client';

import { useEffect, useState, useTransition, useCallback } from 'react';
import { useAppStore } from '@/hooks/use-app-store';
import { getPendingProperties, updatePropertyStatusAction } from '@/lib/actions';
import type { Property } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, ShieldX, Check, X, CheckCircle, BedDouble, Bath, Maximize } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import Image from 'next/image';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogClose } from '@/components/ui/dialog';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';

export default function ApprovalPage() {
    const { user, isPremium } = useAppStore();
    const { toast } = useToast();
    const [pendingProperties, setPendingProperties] = useState<Property[]>([]);
    const [loading, setLoading] = useState(true);
    const [isProcessing, startProcessing] = useTransition();
    const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);

    useEffect(() => {
        if (isPremium) {
            getPendingProperties()
                .then(setPendingProperties)
                .finally(() => setLoading(false));
        } else {
            setLoading(false);
        }
    }, [isPremium]);

    const handleAction = useCallback((propertyId: string, status: 'approved' | 'declined') => {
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
    }, [user, toast]);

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
                                <p className="text-lg font-bold text-primary">{property.priceOnRequest ? 'Ask' : `₹${property.price.toLocaleString('en-IN')}`}</p>
                                <p className="text-sm text-muted-foreground line-clamp-3">{property.description}</p>
                                <Dialog>
                                    <DialogTrigger asChild>
                                        <Button variant="outline" size="sm" onClick={() => setSelectedProperty(property)}>
                                            View Full Details
                                        </Button>
                                    </DialogTrigger>
                                </Dialog>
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

            {selectedProperty && (
                <Dialog open={!!selectedProperty} onOpenChange={(isOpen) => !isOpen && setSelectedProperty(null)}>
                    <DialogContent className="max-w-4xl w-full h-[90vh] flex flex-col p-2 sm:p-4">
                        <DialogHeader className="flex-shrink-0 flex-row items-center justify-between border-b pb-2 px-2 sm:px-4">
                            <DialogTitle className="text-lg font-headline truncate">{selectedProperty.title}</DialogTitle>
                            <DialogClose asChild>
                                <Button variant="ghost" size="icon"><X/></Button>
                            </DialogClose>
                        </DialogHeader>
                        <div className="flex-grow overflow-y-auto pr-4">
                            <div className="grid md:grid-cols-2 gap-8 py-4">
                                <div>
                                    <Carousel className="w-full rounded-lg overflow-hidden shadow-lg border">
                                        <CarouselContent>
                                            {selectedProperty.images.map((img, index) => (
                                                <CarouselItem key={index}>
                                                    <div className="aspect-video relative">
                                                        <Image
                                                            src={img}
                                                            alt={`${selectedProperty.title} image ${index + 1}`}
                                                            fill
                                                            className="object-cover w-full h-full"
                                                        />
                                                    </div>
                                                </CarouselItem>
                                            ))}
                                        </CarouselContent>
                                        <CarouselPrevious className="absolute left-2 top-1/2 -translate-y-1/2 z-10 h-8 w-8 bg-black/30 hover:bg-black/60 text-white border-0" />
                                        <CarouselNext className="absolute right-2 top-1/2 -translate-y-1/2 z-10 h-8 w-8 bg-black/30 hover:bg-black/60 text-white border-0" />
                                    </Carousel>
                                    <Card className="mt-4">
                                        <CardHeader>
                                            <CardTitle>Key Features</CardTitle>
                                        </CardHeader>
                                        <CardContent>
                                            <ul className="space-y-2">
                                                {selectedProperty.features.map((feature, index) => (
                                                    <li key={index} className="flex items-center gap-2 text-muted-foreground">
                                                        <CheckCircle className="h-4 w-4 text-green-500" />
                                                        <span>{feature}</span>
                                                    </li>
                                                ))}
                                            </ul>
                                        </CardContent>
                                    </Card>
                                </div>
                                <div>
                                    <Badge variant={selectedProperty.type === 'sale' ? 'default' : 'secondary'} className="capitalize mb-2">
                                        For {selectedProperty.type}
                                    </Badge>
                                    <h1 className="text-2xl font-headline font-bold text-primary">{selectedProperty.title}</h1>
                                    <p className="text-muted-foreground mt-1">{selectedProperty.address}</p>

                                    <Separator className="my-4" />

                                    <p className="text-3xl font-bold font-headline text-accent">
                                        {selectedProperty.priceOnRequest ? 'Ask' : `₹${selectedProperty.price.toLocaleString('en-IN')}`}
                                    </p>
                                    
                                    <div className="grid grid-cols-3 gap-4 text-center my-4">
                                        <div className="flex flex-col items-center justify-center gap-1 p-2 rounded-md bg-muted/50">
                                            <BedDouble className="h-6 w-6 text-primary" />
                                            <span className="font-semibold">{selectedProperty.bedrooms}</span>
                                            <span className="text-xs text-muted-foreground">Beds</span>
                                        </div>
                                        <div className="flex flex-col items-center justify-center gap-1 p-2 rounded-md bg-muted/50">
                                            <Bath className="h-6 w-6 text-primary" />
                                            <span className="font-semibold">{selectedProperty.bathrooms}</span>
                                            <span className="text-xs text-muted-foreground">Baths</span>
                                        </div>
                                        <div className="flex flex-col items-center justify-center gap-1 p-2 rounded-md bg-muted/50">
                                            <Maximize className="h-6 w-6 text-primary" />
                                            <span className="font-semibold">{selectedProperty.area}</span>
                                            <span className="text-xs text-muted-foreground">sqft</span>
                                        </div>
                                    </div>

                                    <Separator className="my-4" />

                                    <h3 className="font-bold text-lg mb-2">Description</h3>
                                    <p className="text-muted-foreground text-sm leading-relaxed">
                                        {selectedProperty.description}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </DialogContent>
                </Dialog>
            )}
        </div>
    );
}
