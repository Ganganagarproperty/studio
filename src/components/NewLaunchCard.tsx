
'use client';

import type { NewLaunch } from '@/lib/types';
import { Card, CardContent } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from './ui/carousel';
import Image from 'next/image';
import { Rocket, Star } from 'lucide-react';
import { useTranslation } from '@/hooks/use-translation';
import Link from 'next/link';

interface NewLaunchCardProps {
    launch: NewLaunch;
}

export const NewLaunchCard = ({ launch }: NewLaunchCardProps) => {
    const { t } = useTranslation();
    
    const inquiryText = `Hello, I am interested in the new launch project: "${launch.title}". Please provide more details.`;
    const whatsappUrl = `https://wa.me/919414876196?text=${encodeURIComponent(inquiryText)}`;

    return (
        <Link href={`/new-launch/${launch.id}`} className="block h-full">
            <Card className="overflow-hidden group border-2 border-transparent hover:border-primary transition-all duration-300 bg-gradient-to-br from-card to-primary/10 shadow-lg hover:shadow-primary/20 h-full">
                <div className="grid md:grid-cols-2 h-full">
                    <div className="relative w-full aspect-video md:aspect-auto">
                        <Carousel className="w-full h-full">
                            <CarouselContent>
                                {launch.images.map((img, index) => (
                                    <CarouselItem key={index}>
                                        <div className="relative w-full h-full aspect-video md:aspect-[4/3.5]">
                                            <Image
                                                src={img}
                                                alt={launch.title}
                                                fill
                                                className="object-cover"
                                                sizes="(max-width: 768px) 100vw, 50vw"
                                            />
                                        </div>
                                    </CarouselItem>
                                ))}
                            </CarouselContent>
                            <CarouselPrevious className="absolute left-2 top-1/2 -translate-y-1/2 z-10 h-8 w-8 bg-black/30 hover:bg-black/60 text-white border-0" />
                            <CarouselNext className="absolute right-2 top-1/2 -translate-y-1/2 z-10 h-8 w-8 bg-black/30 hover:bg-black/60 text-white border-0" />
                        </Carousel>
                    </div>
                    <CardContent className="p-6 flex flex-col justify-between">
                        <div>
                            <Badge className="mb-2 bg-primary text-primary-foreground font-bold">
                            <Rocket className="mr-2 h-4 w-4" /> New Launch
                            </Badge>
                            <h3 className="font-headline text-xl font-bold text-primary">{launch.title}</h3>
                            <p className="text-sm text-muted-foreground mt-1 mb-3">{launch.location}</p>
                            
                            <div className="flex flex-wrap gap-2 mb-4">
                                <Badge variant="secondary">{launch.projectType}</Badge>
                                <Badge variant="outline">{launch.status}</Badge>
                            </div>
                            
                            <p className="text-sm text-muted-foreground line-clamp-3 mb-4">{launch.description}</p>
                            
                            <h4 className="font-semibold text-sm mb-2">Amenities:</h4>
                            <div className="flex flex-wrap gap-2 max-h-20 overflow-y-auto">
                                {launch.amenities.map((amenity, index) => (
                                    <div key={index} className="flex items-center text-xs text-foreground bg-secondary/50 px-2 py-1 rounded-md">
                                        <Star className="h-3 w-3 mr-1.5 text-primary" />
                                        <span>{amenity}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div className="mt-6 flex gap-2">
                            <Button asChild className="w-full font-bold">
                                <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()}>
                                    {t('inquireNow')}
                                </a>
                            </Button>
                            {launch.brochureUrl && (
                                <Button asChild variant="outline" className="w-full">
                                    <a href={launch.brochureUrl} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()}>
                                        Download Brochure
                                    </a>
                                </Button>
                            )}
                        </div>
                    </CardContent>
                </div>
            </Card>
        </Link>
    );
};
