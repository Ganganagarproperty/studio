
'use client';

import type { NewLaunch } from '@/lib/types';
import { Card, CardContent } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import Image from 'next/image';
import { Rocket, Star, Building2, MapPin, ArrowRight } from 'lucide-react';
import { useTranslation } from '@/hooks/use-translation';
import Link from 'next/link';

interface NewLaunchCardProps {
    launch: NewLaunch;
}

export const NewLaunchCard = ({ launch }: NewLaunchCardProps) => {
    const { t } = useTranslation();
    
    return (
        <Link href={`/new-launch/${launch.id}`} className="block h-full">
            <Card className="group relative flex flex-col h-full w-full overflow-hidden rounded-lg bg-card shadow-lg transition-all duration-300 hover:scale-105 hover:shadow-primary/20 hover:shadow-xl border-2 border-transparent hover:border-primary">
                <div className="relative block w-full overflow-hidden aspect-[16/10]">
                    <Image
                        src={launch.images[0]}
                        alt={launch.title}
                        fill
                        className="object-cover transition-transform duration-500 group-hover:scale-110"
                        sizes="(max-width: 768px) 100vw, 50vw"
                    />
                     <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent"></div>
                    <Badge className="absolute top-2 left-2 bg-primary text-primary-foreground font-bold shadow-lg">
                        <Rocket className="mr-1.5 h-3 w-3" /> New Launch
                    </Badge>
                </div>
                
                <CardContent className="p-3 space-y-2 flex flex-col flex-grow">
                    <div>
                        <h3 className="font-headline text-base sm:text-lg font-bold text-primary truncate">{launch.title}</h3>
                        <div className="flex items-center text-xs text-muted-foreground mt-1">
                            <MapPin className="h-3 w-3 mr-1.5 flex-shrink-0"/>
                            <span className="truncate">{launch.location}</span>
                        </div>
                    </div>

                    <div className="flex items-center gap-3 text-xs">
                        <div className="flex items-center gap-1.5 text-muted-foreground">
                             <Building2 className="h-3 w-3 text-accent" />
                            <span>{launch.projectType}</span>
                        </div>
                         <div className="flex items-center gap-1.5 text-muted-foreground">
                             <Star className="h-3 w-3 text-accent" />
                            <span>{launch.status}</span>
                        </div>
                    </div>
                   
                    <div className="mt-auto pt-2">
                        <Button variant="secondary" size="sm" className="w-full font-semibold rounded-full text-xs sm:text-sm">
                            View Details <ArrowRight className="ml-2 h-4 w-4" />
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </Link>
    );
};
