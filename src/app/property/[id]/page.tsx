'use client';

import { doc, getDoc, collection, query, where, limit, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { Property } from '@/lib/types';
import { notFound, useParams } from 'next/navigation';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';
import { Badge } from '@/components/ui/badge';
import { BedDouble, Bath, Maximize, CheckCircle, Phone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { useEffect, useState } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { PropertyCard } from '@/components/PropertyCard';
import { PropertyCardSkeleton } from '@/components/PropertyCardSkeleton';
import { useTranslation } from '@/hooks/use-translation';

const PropertyDetailsSkeleton = () => {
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

export default function PropertyDetailsPage() {
    const params = useParams<{ id: string }>();
    const [property, setProperty] = useState<Property | null>(null);
    const [similarProperties, setSimilarProperties] = useState<Property[]>([]);
    const [loading, setLoading] = useState(true);
    const { t } = useTranslation();

    useEffect(() => {
        async function getProperty(id: string) {
            if (!id) return;
            setLoading(true);
            setProperty(null);
            setSimilarProperties([]);
            window.scrollTo(0, 0);

            try {
                const docRef = doc(db, 'properties', id);
                const docSnap = await getDoc(docRef);
    
                if (docSnap.exists()) {
                    const data = docSnap.data();
                    const mainProperty = { 
                        id: docSnap.id,
                        title: data.title || 'Untitled Property',
                        type: data.type || 'sale',
                        propertyType: data.propertyType || 'Unknown',
                        description: data.description || '',
                        price: data.price || 0,
                        pricePerSqft: data.pricePerSqft,
                        priceInputMode: data.priceInputMode,
                        address: data.address || '',
                        bedrooms: data.bedrooms || 0,
                        bathrooms: data.bathrooms || 0,
                        area: data.area || 0,
                        length: data.length,
                        width: data.width,
                        areaInputMode: data.areaInputMode,
                        images: Array.isArray(data.images) && data.images.length > 0 ? data.images : ['https://placehold.co/600x400.png'],
                        features: data.features || [],
                        isHotDeal: data.isHotDeal || false,
                        createdAt: data.createdAt || '',
                    } as Property;
                    setProperty(mainProperty);

                    if (mainProperty.propertyType) {
                        const propertiesQuery = query(
                            collection(db, "properties"),
                            where("propertyType", "==", mainProperty.propertyType),
                            limit(5)
                        );
                        const querySnapshot = await getDocs(propertiesQuery);
                        const similar: Property[] = [];
                        querySnapshot.forEach(doc => {
                            if (doc.id !== id) {
                                const docData = doc.data();
                                similar.push({
                                    id: doc.id,
                                    title: docData.title || 'Untitled Property',
                                    type: docData.type || 'sale',
                                    propertyType: docData.propertyType || 'Unknown',
                                    description: docData.description || '',
                                    price: docData.price || 0,
                                    pricePerSqft: docData.pricePerSqft,
                                    priceInputMode: docData.priceInputMode,
                                    address: docData.address || '',
                                    bedrooms: docData.bedrooms || 0,
                                    bathrooms: docData.bathrooms || 0,
                                    area: docData.area || 0,
                                    length: docData.length,
                                    width: docData.width,
                                    areaInputMode: docData.areaInputMode,
                                    images: Array.isArray(docData.images) && docData.images.length > 0 ? docData.images : ['https://placehold.co/600x400.png'],
                                    features: docData.features || [],
                                    isHotDeal: docData.isHotDeal || false,
                                    createdAt: docData.createdAt || '',
                                } as Property);
                            }
                        });
                        setSimilarProperties(similar.slice(0, 4));
                    }
                } else {
                    setProperty(null);
                }
            } catch (error) {
                console.error("Error fetching property details:", error);
                setProperty(null);
            } finally {
                setLoading(false);
            }
        }
    
        if (params.id) {
            getProperty(params.id as string);
        }
    }, [params.id]);
    
    if (loading) {
        return <PropertyDetailsSkeleton />;
    }

    if (!property) {
        notFound();
    }
    
    const inquiryText = `Hello, I am interested in your property listed on Ganganagar Property: "${property.title}" (ID: ${property.id}). Please provide more details.`;
    const whatsappUrl = `https://wa.me/919414876196?text=${encodeURIComponent(inquiryText)}`;

    const similarPropertiesTitle = <>{t('similar')} <span className="text-primary">{t('properties')}</span></>;

    return (
        <div className="bg-background">
            <div className="container py-12 md:py-20">
                <div className="grid md:grid-cols-5 gap-8 lg:gap-12">
                    {/* Image Carousel */}
                    <div className="md:col-span-3">
                        <Carousel className="w-full rounded-lg overflow-hidden shadow-lg border">
                            <CarouselContent>
                                {property.images.map((img, index) => (
                                    <CarouselItem key={index}>
                                        <div className="aspect-video relative">
                                            <img
                                                src={img}
                                                alt={`${property.title} image ${index + 1}`}
                                                className="object-cover w-full h-full"
                                                data-ai-hint="house interior"
                                            />
                                        </div>
                                    </CarouselItem>
                                ))}
                            </CarouselContent>
                             <CarouselPrevious className="absolute left-2 md:left-4 top-1/2 -translate-y-1/2 z-10 h-10 w-10 md:h-12 md:w-12 bg-black/30 hover:bg-black/60 text-white border-0 backdrop-blur-sm" />
                             <CarouselNext className="absolute right-2 md:right-4 top-1/2 -translate-y-1/2 z-10 h-10 w-10 md:h-12 md:w-12 bg-black/30 hover:bg-black/60 text-white border-0 backdrop-blur-sm" />
                        </Carousel>
                    </div>

                    {/* Property Details */}
                    <div className="md:col-span-2">
                        <Card className="h-full flex flex-col">
                            <CardHeader>
                                <div className="flex justify-between items-start gap-4">
                                    <div>
                                        <Badge variant={property.type === 'sale' ? 'default' : 'secondary'} className="capitalize mb-2">
                                            {t('for')} {t(property.type)}
                                        </Badge>
                                        <h1 className="text-2xl md:text-3xl font-headline font-bold text-primary">{property.title}</h1>
                                        <p className="text-muted-foreground mt-1">{property.address}</p>
                                    </div>
                                    {property.isHotDeal && <Badge className="bg-primary text-primary-foreground text-sm shadow-lg whitespace-nowrap mt-1">{t('hotDeal')}</Badge>}
                                </div>
                            </CardHeader>
                            <CardContent className="space-y-6 flex-grow flex flex-col">
                                <div>
                                    <p className="text-3xl md:text-4xl font-bold font-headline text-accent flex items-baseline gap-x-2">
                                        <span>
                                            {property.type === 'sale' && property.priceInputMode === 'perSqft' && property.pricePerSqft ?
                                                `₹${property.pricePerSqft.toLocaleString('en-IN')}` :
                                                `₹${property.price.toLocaleString('en-IN')}`
                                            }
                                        </span>
                                        {property.type === 'sale' && property.priceInputMode === 'perSqft' && property.pricePerSqft ?
                                            <span className="text-lg text-muted-foreground font-body font-normal"> / {t('sqft')}</span> :
                                            (property.type === 'rent' && <span className="text-lg text-muted-foreground font-body font-normal"> {t('perMonth')}</span>)
                                        }
                                    </p>
                                </div>
                                
                                <Separator />

                                <div className="grid grid-cols-3 gap-4 text-center">
                                    <div className="flex flex-col items-center justify-center gap-2 p-2 rounded-md bg-muted/50 h-full">
                                        <BedDouble className="h-7 w-7 text-primary" />
                                        <span className="font-semibold">{property.bedrooms}</span>
                                        <span className="text-xs text-muted-foreground">{t('beds')}</span>
                                    </div>
                                    <div className="flex flex-col items-center justify-center gap-2 p-2 rounded-md bg-muted/50 h-full">
                                        <Bath className="h-7 w-7 text-primary" />
                                        <span className="font-semibold">{property.bathrooms}</span>
                                        <span className="text-xs text-muted-foreground">{t('baths')}</span>
                                    </div>
                                    <div className="flex flex-col items-center justify-center gap-2 p-2 rounded-md bg-muted/50 h-full">
                                        <Maximize className="h-7 w-7 text-primary" />
                                        <span className="font-semibold">
                                            {property.areaInputMode === 'dimensions' && property.length && property.width
                                                ? `${property.length}x${property.width}`
                                                : property.area
                                            }
                                        </span>
                                        <span className="text-xs text-muted-foreground">
                                            {property.areaInputMode === 'dimensions' && property.length && property.width
                                                ? 'ft'
                                                : t('sqft')
                                            }
                                        </span>
                                    </div>
                                </div>
                                
                                <div className="mt-auto pt-4">
                                    <Button asChild size="lg" className="w-full font-bold text-base md:text-lg rounded-full hover:scale-105 transition-transform duration-300 hover:accent-glow">
                                        <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
                                            <Phone className="mr-3 h-5 w-5"/>
                                            {t('inquireNow')}
                                        </a>
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>

                {/* Description and Features */}
                <div className="grid md:grid-cols-5 gap-8 lg:gap-12 mt-12">
                     <div className="md:col-span-3">
                        <Card>
                            <CardHeader>
                                <CardTitle>{t('aboutThisProperty')}</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <p className="text-muted-foreground leading-relaxed">
                                    { property.description || t('noDescriptionProvided') }
                                </p>
                            </CardContent>
                        </Card>
                    </div>
                    <div className="md:col-span-2">
                        <Card>
                             <CardHeader>
                                <CardTitle>{t('keyFeatures')}</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <ul className="space-y-3">
                                    {property.features.length > 0 ? (
                                        property.features.map((feature, index) => (
                                            <li key={index} className="flex items-center gap-3">
                                                <CheckCircle className="h-5 w-5 text-green-500" />
                                                <span className="text-muted-foreground">{feature}</span>
                                            </li>
                                        ))
                                    ) : (
                                        <li className="text-muted-foreground">{t('noFeaturesListed')}</li>
                                    )}
                                </ul>
                            </CardContent>
                        </Card>
                    </div>
                </div>

                {/* Similar Properties Section */}
                {similarProperties.length > 0 && (
                    <div className="mt-20">
                        <h2 className="text-3xl md:text-4xl font-bold font-headline mb-12 relative text-center after:content-[''] after:absolute after:w-16 md:after:w-24 after:h-0.5 after:bg-primary after:left-1/2 after:-translate-x-1/2 after:bottom-[-1rem]">
                            {similarPropertiesTitle}
                        </h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                            {similarProperties.map((p) => (
                                <PropertyCard key={p.id} property={p} />
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
