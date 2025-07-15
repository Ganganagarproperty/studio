
'use client';

import type { NewLaunch } from '@/lib/types';
import { Card, CardContent } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import Image from 'next/image';
import { Rocket, Star, Building2, MapPin } from 'lucide-react';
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
            <Card className="group relative flex flex-col h-full w-full overflow-hidden rounded-lg bg-gradient-to-br from-card to-primary/10 shadow-lg transition-all duration-300 hover:scale-105 hover:shadow-primary/20 hover:shadow-2xl border-2 border-transparent hover:border-primary">
                <div className="relative block w-full overflow-hidden aspect-[16/9]">
                    <Image
                        src={launch.images[0]}
                        alt={launch.title}
                        fill
                        className="object-cover transition-transform duration-500 group-hover:scale-110"
                        sizes="(max-width: 768px) 100vw, 50vw"
                    />
                     <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent"></div>
                    <Badge className="absolute top-3 left-3 bg-primary text-primary-foreground font-bold shadow-lg">
                        <Rocket className="mr-2 h-4 w-4" /> New Launch
                    </Badge>
                </div>
                
                <CardContent className="p-4 space-y-3 flex flex-col flex-grow">
                    <div>
                        <h3 className="font-headline text-lg font-bold text-primary truncate">{launch.title}</h3>
                        <div className="flex items-center text-sm text-muted-foreground mt-1">
                            <MapPin className="h-4 w-4 mr-1.5 flex-shrink-0"/>
                            <span className="truncate">{launch.location}</span>
                        </div>
                    </div>

                    <div className="flex items-center gap-4 text-sm pt-2">
                        <div className="flex items-center gap-2 text-muted-foreground">
                             <Building2 className="h-4 w-4 text-accent" />
                            <span>{launch.projectType}</span>
                        </div>
                         <div className="flex items-center gap-2 text-muted-foreground">
                             <Star className="h-4 w-4 text-accent" />
                            <span>{launch.status}</span>
                        </div>
                    </div>
                   
                    <div className="mt-auto pt-3 flex gap-2">
                        <Button asChild className="w-full font-bold rounded-full bg-primary/90 hover:bg-primary hover:scale-105 transition-transform text-sm sm:text-base">
                            <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()}>
                                {t('inquireNow')}
                            </a>
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </Link>
    );
};
