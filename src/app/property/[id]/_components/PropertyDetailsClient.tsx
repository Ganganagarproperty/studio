
'use client';

import type { Property } from '@/lib/types';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';
import { Badge } from '@/components/ui/badge';
import { BedDouble, Bath, Maximize, CheckCircle, Phone, User, Share2, MessageCircle } from 'lucide-react';
import { PropertyVideo } from '@/components/PropertyVideo';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { PropertyCard } from '@/components/PropertyCard';
import { useTranslation } from '@/hooks/use-translation';
import Image from 'next/image';
import { useAppStore } from '@/hooks/use-app-store';
import { getPropertyImages } from '@/lib/property-image';

interface PropertyDetailsClientProps {
    property: Property;
    similarProperties: Property[];
}

export function PropertyDetailsClient({ property, similarProperties }: PropertyDetailsClientProps) {
    const { t } = useTranslation();
    const { isPremium } = useAppStore();
    const { toast } = useToast();
    const handleShare = async () => {
        const shareData = { title: 'Ganganagar Property', text: `Check out this property: ${property.title}`, url: window.location.href };
        try {
            if (navigator.share) await navigator.share(shareData);
            else throw new Error('no-share');
        } catch (err: any) {
            if (err?.name === 'AbortError') return;
            try { await navigator.clipboard.writeText(shareData.url); toast({ title: 'Link Copied', description: 'Property link copy ho gaya.' }); } catch {}
        }
    };
    
    const inquiryText = `Hello, I am interested in your property listed on Ganganagar Property: "${property.title}" (ID: ${property.id}). Please provide more details.`;
    const whatsappUrl = `https://wa.me/919414876196?text=${encodeURIComponent(inquiryText)}`;

    const displayImages = getPropertyImages(property);
    const similarPropertiesTitle = <>{t('similar')} <span className="text-primary">{t('properties')}</span></>;

    return (
        <div className="bg-background">
            <div className="container py-8 md:py-12">
                <div className="grid md:grid-cols-5 gap-8 lg:gap-12">
                    {/* Image Carousel */}
                    <div className="md:col-span-3">
                        <Carousel className="w-full rounded-lg overflow-hidden shadow-lg border">
                            <CarouselContent>
                                {displayImages.map((img, index) => (
                                    <CarouselItem key={index}>
                                        <div className="aspect-video relative">
                                            <Image
                                                src={img}
                                                alt={`${property.title} image ${index + 1}`}
                                                fill
                                                priority={index === 0}
                                                className="object-cover w-full h-full"
                                                data-ai-hint="house interior"
                                                sizes="(max-width: 768px) 100vw, 60vw"
                                            />
                                        </div>
                                    </CarouselItem>
                                ))}
                            </CarouselContent>
                             <CarouselPrevious className="absolute left-2 md:left-4 top-1/2 -translate-y-1/2 z-10 h-10 w-10 bg-black/30 hover:bg-black/60 text-white border-0 backdrop-blur-sm" />
                             <CarouselNext className="absolute right-2 md:right-4 top-1/2 -translate-y-1/2 z-10 h-10 w-10 bg-black/30 hover:bg-black/60 text-white border-0 backdrop-blur-sm" />
                        </Carousel>
                        {displayImages.length > 1 && (
                            <div className="flex gap-2 mt-3 overflow-x-auto pb-1">
                                {displayImages.map((img, i) => (
                                    <div key={i} className="relative h-16 w-24 shrink-0 overflow-hidden rounded-md border">
                                        <Image src={img} alt={`${property.title} thumbnail ${i + 1}`} fill className="object-cover" sizes="96px" />
                                    </div>
                                ))}
                            </div>
                        )}
                        {property.videoUrl && (
                            <div className="mt-6">
                                <h2 className="text-xl md:text-2xl font-headline font-bold mb-3">Property <span className="text-primary">Video</span></h2>
                                <PropertyVideo videoUrl={property.videoUrl} title={property.title} />
                            </div>
                        )}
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
                                        <p className="text-muted-foreground mt-1 text-sm md:text-base">{property.address}</p>
                                        {isPremium && property.listerPhone && (
                                            <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
                                                <User className="h-3 w-3" />
                                                <span>Listed by: {property.listerPhone}</span>
                                            </div>
                                        )}
                                    </div>
                                    {property.isHotDeal && <Badge className="bg-primary text-primary-foreground text-sm shadow-lg whitespace-nowrap mt-1">{t('hotDeal')}</Badge>}
                                </div>
                            </CardHeader>
                            <CardContent className="space-y-4 md:space-y-6 flex-grow flex flex-col">
                                <div>
                                    <div className="flex items-end gap-x-2">
                                        <p className="text-3xl md:text-4xl font-bold font-headline text-accent flex items-baseline gap-x-2">
                                            <span>
                                                {property.priceOnRequest ?
                                                    'Ask' :
                                                    property.type === 'sale' && property.priceInputMode === 'perSqft' && property.pricePerSqft ?
                                                    `₹${property.pricePerSqft.toLocaleString('en-IN')}` :
                                                    `₹${property.price.toLocaleString('en-IN')}`
                                                }
                                            </span>
                                            {!property.priceOnRequest && (property.type === 'sale' && property.priceInputMode === 'perSqft' && property.pricePerSqft ?
                                                <span className="text-lg text-muted-foreground font-body font-normal"> / {t('sqft')}</span> :
                                                (property.type === 'rent' && <span className="text-lg text-muted-foreground font-body font-normal"> {t('perMonth')}</span>))
                                            }
                                        </p>
                                        {!property.priceOnRequest && property.isNegotiable && (
                                            <Badge variant="outline" className="text-xs mb-1">Negotiable</Badge>
                                        )}
                                    </div>
                                </div>
                                
                                <Separator />

                                <div className="grid grid-cols-3 gap-2 sm:gap-4 text-center">
                                    <div className="flex flex-col items-center justify-center gap-1 sm:gap-2 p-2 rounded-md bg-muted/50 h-full">
                                        <BedDouble className="h-6 w-6 sm:h-7 sm:w-7 text-primary" />
                                        <span className="font-semibold text-sm sm:text-base">{property.bedrooms}</span>
                                        <span className="text-xs text-muted-foreground">{t('beds')}</span>
                                    </div>
                                    <div className="flex flex-col items-center justify-center gap-1 sm:gap-2 p-2 rounded-md bg-muted/50 h-full">
                                        <Bath className="h-6 w-6 sm:h-7 sm:w-7 text-primary" />
                                        <span className="font-semibold text-sm sm:text-base">{property.bathrooms}</span>
                                        <span className="text-xs text-muted-foreground">{t('baths')}</span>
                                    </div>
                                    <div className="flex flex-col items-center justify-center gap-1 sm:gap-2 p-2 rounded-md bg-muted/50 h-full">
                                        <Maximize className="h-6 w-6 sm:h-7 sm:w-7 text-primary" />
                                        <span className="font-semibold text-sm sm:text-base">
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
                                
                                <div className="mt-auto pt-4 space-y-3">
                                    <Button asChild size="lg" className="w-full font-bold text-base md:text-lg rounded-full hover:scale-105 transition-transform duration-300">
                                        <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
                                            <MessageCircle className="mr-3 h-5 w-5"/>
                                            WhatsApp par puchein
                                        </a>
                                    </Button>
                                    <div className="flex gap-3">
                                        <Button asChild size="lg" variant="outline" className="flex-1 font-bold rounded-full">
                                            <a href="tel:+919414876196"><Phone className="mr-2 h-5 w-5"/>Call karein</a>
                                        </Button>
                                        <Button size="lg" variant="outline" className="flex-1 font-bold rounded-full" onClick={handleShare}>
                                            <Share2 className="mr-2 h-5 w-5"/>Share
                                        </Button>
                                    </div>
                                    <p className="text-center text-xs text-muted-foreground">Deepak Aggarwal +91 94148 76196 · Rekha Saxena +91 96948 55999</p>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>

                {/* Description and Features */}
                <div className="grid md:grid-cols-5 gap-8 lg:gap-12 mt-8 md:mt-12">
                     <div className="md:col-span-3">
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-xl md:text-2xl">{t('aboutThisProperty')}</CardTitle>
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
                                <CardTitle className="text-xl md:text-2xl">{t('keyFeatures')}</CardTitle>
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
                    <div className="mt-16 md:mt-20">
                        <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold font-headline mb-8 md:mb-12 relative text-center after:content-[''] after:absolute after:w-16 md:after:w-24 after:h-0.5 after:bg-primary after:left-1/2 after:-translate-x-1/2 after:bottom-[-1rem]">
                            {similarPropertiesTitle}
                        </h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 md:gap-8">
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
