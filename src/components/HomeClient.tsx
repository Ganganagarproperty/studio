
'use client';

import { useMemo, useRef, type FC, useState, useEffect } from 'react';
import { PropertyCard } from '@/components/PropertyCard';
import { sharedImageKeys } from '@/lib/property-image';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import Image from 'next/image';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "@/components/ui/carousel";
import Autoplay from "embla-carousel-autoplay";
import { Search, Award, KeyRound, ArrowRight, Flame, Tag, BedDouble, Bath, Maximize, Upload, Building, Home as HomeIcon, LandPlot, Store, FileText } from 'lucide-react';
import type { Property, Notification, NewLaunch, NewsItem } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Badge } from './ui/badge';
import { useTranslation } from '@/hooks/use-translation';
import { NotificationMarquee } from './NotificationMarquee';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Card, CardContent } from './ui/card';
import { Logo } from './Logo';
import { getVideoThumbnail } from './PropertyVideo';
import { PlayCircle } from 'lucide-react';
import { NewsCard } from './NewsCard';

interface HomeClientProps {
  initialProperties: Property[];
  recentNotifications: Notification[];
  initialNewLaunches: NewLaunch[];
  latestNews: NewsItem[];
  sharedImages?: string[];
}


const HeroSearchForm: FC<{ large?: boolean }> = ({ large }) => {
  const [query, setQuery] = useState('');
  return (
    <form
      action="/listings"
      method="get"
      className="w-full max-w-2xl mx-auto"
      onSubmit={(e) => {
        e.preventDefault();
        window.location.href = query.trim() ? `/listings?q=${encodeURIComponent(query.trim())}` : '/listings';
      }}
    >
      <div className={`flex items-center w-full ${large ? 'h-16' : 'h-14'} bg-background rounded-full pl-6 pr-2 shadow-lg hover:shadow-primary/20 transition-shadow`}>
        <Search className="h-6 w-6 text-muted-foreground shrink-0" />
        <input
          type="search"
          name="q"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by property or location..."
          aria-label="Search by property or location"
          className="ml-4 flex-1 min-w-0 bg-transparent text-foreground text-base sm:text-lg outline-none placeholder:text-muted-foreground"
        />
        <Button type="submit" className={`ml-auto rounded-full font-bold ${large ? 'h-12 w-32 text-base' : 'h-10 w-28'}`}>
          Search
        </Button>
      </div>
    </form>
  );
};

const HeroHeadlineSection: FC = () => {
  const { t } = useTranslation();
  return (
    <section className="relative w-full bg-background text-center overflow-hidden">
      <div className="container px-4 pt-12 pb-10 md:pt-16 md:pb-12 flex flex-col items-center">
        <p className="text-primary font-bold tracking-widest text-xs sm:text-sm mb-3">GANGANAGAR PROPERTY (BLACK BROKERS) • BUY • SELL • RENT</p>
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold font-headline mb-4 max-w-4xl">
          {t('findYourDreamProperty')}
        </h1>
        <p className="text-base sm:text-lg text-muted-foreground mb-5 max-w-3xl">
          {t('discoverFineSelection')}
        </p>
        <div className="mb-6 flex flex-col items-center">
          <p className="text-primary font-bold tracking-widest text-[11px] sm:text-xs mb-3">MEET YOUR PROPERTY PARTNERS</p>
          <div className="flex items-start justify-center gap-8 sm:gap-12">
            {[
              { name: 'Deepak Aggarwal', photo: '/deepak-aggarwal-round.jpg' },
              { name: 'Rekha Saxena', photo: '/rekha-saxena.jpg' },
            ].map((partner) => (
              <div key={partner.name} className="flex flex-col items-center">
                <div className="relative h-20 w-20 sm:h-24 sm:w-24 overflow-hidden rounded-full border-2 border-primary shadow-lg">
                  <Image src={partner.photo} alt={partner.name} fill className="object-cover object-top" sizes="96px" priority />
                </div>
                <p className="mt-2 text-sm sm:text-base font-bold text-primary">{partner.name}</p>
              </div>
            ))}
          </div>
        </div>
        <HeroSearchForm large />
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button asChild size="lg" className="rounded-full font-bold">
            <Link href="/listings">View Properties</Link>
          </Button>
          <Button asChild size="lg" variant="outline" className="rounded-full font-bold">
            <Link href="/upload">List your property here</Link>
          </Button>
        </div>
      </div>
    </section>
  );
};

const TeamSection: FC = () => {
  const team = [
    {
      name: 'Deepak Aggarwal',
      role: 'Property Consultant, Ganganagar Property (Black Brokers)',
      photo: '/deepak-aggarwal-card.jpg',
      phone: '+91 94148 76196',
      tel: 'tel:+919414876196',
      whatsapp: 'https://wa.me/919414876196',
    },
    {
      name: 'Rekha Saxena',
      role: 'Property Consultant, Ganganagar Property (Black Brokers)',
      photo: '/rekha-saxena.jpg',
      phone: '+91 96948 55999',
      tel: 'tel:+919694855999',
      whatsapp: 'https://wa.me/919694855999',
    },
  ];
  return (
    <section className="py-12 md:py-20 bg-card">
      <div className="container">
        <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold font-headline mb-4 text-center">Meet Your Property Partners</h2>
        <p className="text-sm sm:text-base text-muted-foreground mb-12 max-w-2xl mx-auto text-center">
          Sri Ganganagar me ghar, plot ya dukaan ke liye seedha baat karein — sahi daam, sahi jagah, poora bharosa.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 max-w-3xl mx-auto">
          {team.map((member) => (
            <Card key={member.name} className="overflow-hidden text-center">
              <div className="relative aspect-[4/5] w-full">
                <Image src={member.photo} alt={member.name} fill className="object-cover object-top" sizes="(max-width: 640px) 100vw, 400px" />
              </div>
              <CardContent className="p-6 space-y-2">
                <h3 className="font-headline text-xl font-bold">{member.name}</h3>
                <p className="text-muted-foreground text-sm">{member.role}</p>
                <div className="flex justify-center gap-3 pt-2">
                  <Button asChild className="rounded-full font-bold">
                    <a href={member.tel}>{member.phone}</a>
                  </Button>
                  <Button asChild variant="outline" className="rounded-full font-bold">
                    <a href={member.whatsapp} target="_blank" rel="noopener noreferrer">WhatsApp</a>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

const HeroCarousel: FC<{ properties: Property[] }> = ({ properties }) => {
  const plugin = useRef(Autoplay({ delay: 5000, stopOnInteraction: true }));
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(0);
  const { t } = useTranslation();

  useEffect(() => {
    if (!api) return;
    setCurrent(api.selectedScrollSnap());
    api.on("select", () => setCurrent(api.selectedScrollSnap()));
  }, [api]);

  if (properties.length === 0) {
    return (
      <section className="relative h-[50vh] md:h-[60vh] min-h-[350px] w-full flex items-center justify-center text-center text-white overflow-hidden">
        <Image
          src="https://placehold.co/1920x1080.png"
          alt="Modern buildings"
          fill
          priority
          className="object-cover"
          data-ai-hint="modern city skyline"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-black/60" />
        <div className="relative z-10 container flex flex-col items-center px-4">
          <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold font-headline mb-4 text-glow animate-fade-in-down">
            {t('findYourDreamProperty')}
          </h2>
          <p className="text-base sm:text-lg md:text-xl text-neutral-200 mb-8 max-w-3xl animate-fade-in-up">
            {t('discoverFineSelection')}
          </p>
          <div className="w-full max-w-2xl mt-4">
            <HeroSearchForm large />
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="relative w-full h-[50vh] md:h-[60vh] min-h-[350px] overflow-hidden bg-background">
      <Carousel
        setApi={setApi}
        plugins={[plugin.current]}
        className="w-full h-full"
        onMouseEnter={plugin.current.stop}
        onMouseLeave={plugin.current.reset}
        opts={{ align: "center", loop: true }}
      >
        <CarouselContent className="-ml-0 h-full">
          {properties.map((property, index) => (
            <CarouselItem key={property.id} className="pl-0 basis-full sm:basis-5/6 md:basis-4/5 lg:basis-3/4 xl:basis-2/3">
              <div className={cn(
                "transition-all duration-500 ease-in-out h-full p-2",
                index === current ? "opacity-100 scale-100" : "opacity-40 scale-90"
              )}>
                <Link href={`/property/${property.id}`} className="block h-full w-full relative group rounded-xl overflow-hidden shadow-lg border">
                  <Image
                    src={property.images[0]}
                    alt={property.title}
                    fill
                    priority={index < 2} // Prioritize only the first couple of images
                    className="object-cover"
                    data-ai-hint="house luxury"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 80vw, 66vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
                  <div className="relative z-10 h-full flex flex-col justify-end items-start text-white p-4 sm:p-6 md:p-8">
                    <Badge variant="default" className="text-sm sm:text-base font-bold mb-3 shadow-lg accent-glow py-1 px-2 sm:px-3 border-2 border-white/50 bg-primary hover:bg-primary/90">
                      <Award className="mr-2 h-5 w-5" />
                      {t('hotDeal')}
                    </Badge>
                    <h2 className="text-xl sm:text-2xl md:text-3xl font-extrabold font-headline mb-1 text-glow">
                      {property.title}
                    </h2>
                    <p className="text-sm sm:text-base text-neutral-200 mb-2 max-w-2xl">
                      {property.address}
                    </p>
                    <p className="text-xl sm:text-2xl md:text-3xl font-bold font-headline text-accent mb-4">
                      {property.priceOnRequest ? 'Ask' : <>₹{property.price.toLocaleString('en-IN')}
                      {property.type === 'rent' && <span className="text-sm sm:text-base text-neutral-300 font-body font-normal"> / {t('rent')}</span>}</>}
                    </p>
                    <div className="absolute bottom-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <Button size="icon" className="rounded-full pointer-events-none">
                        <ArrowRight className="h-5 w-5" />
                      </Button>
                    </div>
                  </div>
                </Link>
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 z-10 h-10 w-10 md:h-12 md:w-12 bg-black/30 hover:bg-black/60 text-white border-0 backdrop-blur-sm hidden md:inline-flex" />
        <CarouselNext className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 z-10 h-10 w-10 md:h-12 md:w-12 bg-black/30 hover:bg-black/60 text-white border-0 backdrop-blur-sm hidden md:inline-flex" />
      </Carousel>
    </section>
  );
};


const NewLaunchesCarousel: FC<{ launches: NewLaunch[] }> = ({ launches }) => {
  const plugin = useRef(Autoplay({ delay: 4000, stopOnInteraction: true }));
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    if (!api) return;
    setCurrent(api.selectedScrollSnap());
    const onSelect = () => setCurrent(api.selectedScrollSnap());
    api.on("select", onSelect);
    return () => {
      api.off("select", onSelect);
    };
  }, [api]);
  
  if (launches.length === 0) return null;

  const inquiryText = (title: string) => `Hello, I am interested in the new launch project: "${title}". Please provide more details.`;
  const whatsappUrl = (text: string) => `https://wa.me/919414876196?text=${encodeURIComponent(text)}`;

  return (
    <section className="py-12 md:py-20 bg-background overflow-hidden">
      <div className="container">
        <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold font-headline mb-12 relative text-center after:content-[''] after:absolute after:w-20 md:after:w-24 after:h-0.5 after:bg-primary after:left-1/2 after:-translate-x-1/2 after:bottom-[-1rem]">
          New Launches
        </h2>
        <Carousel
          setApi={setApi}
          plugins={[plugin.current]}
          opts={{ align: "center", loop: true }}
          onMouseEnter={plugin.current.stop}
          onMouseLeave={plugin.current.reset}
          className="w-full"
        >
          <CarouselContent className="-ml-4">
            {launches.map((launch, index) => {
              const isActive = index === current;
              return (
                <CarouselItem key={launch.id} className="pl-4 basis-full md:basis-4/5 lg:basis-3/4">
                    <Link href={`/new-launch/${launch.id}`} className="block h-full">
                        <Card
                        className={cn(
                            "flex flex-col md:flex-row items-center w-full h-full overflow-hidden transition-all duration-500 ease-in-out bg-gradient-to-br from-card to-primary/10",
                            isActive ? "opacity-100 scale-100" : "opacity-50 scale-90"
                        )}
                        >
                        <div className="relative w-full aspect-video md:w-2/3 md:h-full">
                            <Image
                            src={launch.images[0]}
                            alt={launch.title}
                            fill
                            className="object-cover"
                            sizes="(max-width: 768px) 100vw, 50vw"
                            />
                        </div>
                        <CardContent className="w-full md:w-1/3 p-6 space-y-4 flex flex-col justify-between self-stretch">
                            <div>
                            <div className="flex items-center gap-3 mb-4">
                                <Avatar className="h-12 w-12 border-2 border-muted p-1 bg-background">
                                    <Logo className="h-full w-full object-contain" />
                                </Avatar>
                                <div>
                                    <p className="font-bold text-base">Ganganagar Property</p>
                                </div>
                            </div>

                            <h3 className="font-headline text-xl font-bold">{launch.title}</h3>
                            <p className="text-muted-foreground text-sm">{launch.location}</p>
                            <p className="font-bold text-accent text-lg my-2">{launch.projectType}</p>
                            <p className="text-sm text-muted-foreground">{launch.status}</p>
                            </div>
                            <Button asChild className="w-full rounded-full font-bold">
                            <a href={whatsappUrl(inquiryText(launch.title))} target="_blank" rel="noopener noreferrer">
                                Contact
                            </a>
                            </Button>
                        </CardContent>
                        </Card>
                    </Link>
                </CarouselItem>
              );
            })}
          </CarouselContent>
          <div className="hidden md:block">
            <CarouselPrevious className="absolute left-0 top-1/2 -translate-y-1/2 z-10" />
            <CarouselNext className="absolute right-0 top-1/2 -translate-y-1/2 z-10" />
          </div>
        </Carousel>
      </div>
    </section>
  );
};


const QuickLinksSection: FC = () => {
    const { t } = useTranslation();

    const categories = [
        { label: t('houses'), href: '/listings?propertyType=House', icon: HomeIcon },
        { label: t('apartments'), href: '/listings?propertyType=Apartment', icon: Building },
        { label: 'Post Requirement', href: '/requirements', icon: FileText, highlighted: true },
        { label: t('forSale'), href: '/listings?type=sale', icon: Tag },
        { label: t('forRent'), href: '/listings?type=rent', icon: KeyRound },
        { label: t('land'), href: '/listings?propertyType=Land', icon: LandPlot },
        { label: t('commercial'), href: '/listings?propertyType=Shop/Retail', icon: Store },
    ];

    return (
        <section className="py-12 md:py-16 bg-card">
            <div className="container">
                 <div className="sticky top-[80px] z-30 py-4 bg-card -mx-4 px-4 mb-8">
                    <HeroSearchForm />
                </div>

                <h2 className="text-2xl sm:text-3xl font-bold font-headline mb-4 text-center">{t('startYourSearch')}</h2>
                <p className="text-sm sm:text-base text-muted-foreground mb-12 max-w-2xl mx-auto text-center">
                    {t('quicklyFindProperties')}
                </p>
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-4 lg:grid-cols-7 gap-x-4 gap-y-12 md:gap-x-6 justify-center">
                    {categories.map((category) => {
                        const Icon = category.icon;
                        return (
                             <Link href={category.href} key={category.label} className="group text-center flex flex-col items-center">
                                <div className="relative mb-3">
                                    <div className={cn(
                                        "relative h-16 w-16 sm:h-20 sm:w-20 rounded-full flex items-center justify-center shadow-lg transition-all duration-300 group-hover:scale-110 group-hover:-translate-y-2",
                                        category.highlighted 
                                            ? "bg-primary text-primary-foreground" 
                                            : "bg-background group-hover:bg-primary group-hover:text-primary-foreground"
                                    )}>
                                        <Icon className="h-8 w-8 sm:h-10 sm:w-10 transition-colors" />
                                    </div>
                                </div>
                                <div className="bg-background rounded-lg p-4 pt-10 text-center w-full max-w-[150px] shadow-inner -mt-8">
                                    <span className={cn(
                                        "font-semibold text-xs sm:text-sm transition-colors",
                                        category.highlighted ? "text-primary" : "group-hover:text-primary"
                                    )}>{category.label}</span>
                                </div>
                            </Link>
                        )
                    })}
                </div>
            </div>
        </section>
    );
};

const ListingsCarouselSection: FC<{ title: React.ReactNode; properties: Property[]; sectionClassName?: string; serverSharedImages?: string[] }> = ({ title, properties, sectionClassName, serverSharedImages }) => {
  const plugin = useRef(Autoplay({ delay: 3000, stopOnInteraction: true }));
  if (properties.length === 0) return null;
  return (
    <section className={cn("py-12 md:py-20", sectionClassName)}>
      <div className="container">
        <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold font-headline mb-12 relative text-center after:content-[''] after:absolute after:w-20 md:after:w-24 after:h-0.5 after:bg-primary after:left-1/2 after:-translate-x-1/2 after:bottom-[-1rem]">
          {title}
        </h2>
        <Carousel
          plugins={[plugin.current]}
          opts={{ align: "start", loop: properties.length > 4 }}
          className="w-full"
          onMouseEnter={plugin.current.stop}
          onMouseLeave={plugin.current.reset}
        >
          <CarouselContent className="-ml-4">
            {properties.map((property) => (
              <CarouselItem key={property.id} className="pl-4 basis-full xs:basis-[85%] sm:basis-1/2 md:basis-1/3 lg:basis-1/4">
                <PropertyCard property={property} sharedImages={new Set([...(serverSharedImages || []), ...sharedImageKeys(properties)])} />
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious className="absolute left-[-1rem] top-1/2 -translate-y-1/2 z-10 h-12 w-12 hidden md:flex" />
          <CarouselNext className="absolute right-[-1rem] top-1/2 -translate-y-1/2 z-10 h-12 w-12 hidden md:flex" />
        </Carousel>
      </div>
    </section>
  );
};

const ViewAllPropertiesSection: FC = () => {
  const { t } = useTranslation();
  return (
    <section className="py-12 md:py-20 bg-background text-center">
      <div className="container">
        <h2 className="text-xl sm:text-2xl md:text-3xl font-bold font-headline mb-4">{t('theresMoreToDiscover')}</h2>
        <p className="text-sm sm:text-base text-muted-foreground mb-8 max-w-2xl mx-auto">
          {t('wideRangeOfProperties')}
        </p>
        <Button asChild size="lg" className="rounded-full font-bold">
          <Link href="/listings">
            {t('viewAllProperties')} <ArrowRight className="ml-2 h-5 w-5" />
          </Link>
        </Button>
      </div>
    </section>
  );
};

const PropertyVideosSection: FC<{ properties: Property[] }> = ({ properties }) => {
  const withVideo = properties.filter(p => p.videoUrl).slice(0, 8);
  if (withVideo.length === 0) return null;
  return (
    <section className="py-12 md:py-20 bg-background">
      <div className="container">
        <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold font-headline mb-8 text-center">Property <span className="text-primary">Videos</span></h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {withVideo.map(p => (
            <Link key={p.id} href={`/property/${p.id}`} className="group block overflow-hidden rounded-lg bg-card shadow-lg">
              <div className="relative aspect-video overflow-hidden">
                <Image src={getVideoThumbnail(p.videoUrl) || p.images[0]} alt={p.title} fill className="object-cover transition-transform duration-500 group-hover:scale-110" sizes="(max-width:640px) 100vw, 25vw" />
                <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                  <PlayCircle className="h-14 w-14 text-white drop-shadow-lg" />
                </div>
              </div>
              <div className="p-4">
                <h3 className="font-headline font-bold truncate">{p.title}</h3>
                <p className="text-sm text-muted-foreground truncate">{p.address}</p>
                <p className="mt-1 font-bold text-primary">{p.priceOnRequest ? 'Ask' : `₹${p.price.toLocaleString('en-IN')}${p.type === 'rent' ? ' / month' : ''}`}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

const HotNewsSection: FC<{ news: NewsItem[] }> = ({ news }) => {
  if (news.length === 0) return null;
  return (
    <section className="py-12 md:py-20 bg-card">
      <div className="container">
        <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold font-headline mb-4 text-center flex items-center justify-center gap-2">
          <Flame className="h-7 w-7 md:h-9 md:w-9 text-primary" />
          Property News
        </h2>
        <p className="text-sm sm:text-base text-muted-foreground mb-12 max-w-2xl mx-auto text-center">
          Sri Ganganagar ki taaza property khabrein — roz update.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {news.map((item) => (
            <NewsCard key={item.id} news={item} />
          ))}
        </div>
        <div className="text-center mt-10">
          <Button asChild variant="outline" className="rounded-full font-bold">
            <Link href="/notifications">
              Saari khabrein dekhein <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
};

export function HomeClient({ initialProperties, recentNotifications, initialNewLaunches, latestNews, sharedImages: serverSharedImages }: HomeClientProps) {
  const { t } = useTranslation();

  const heroProperties = useMemo(() => 
    initialProperties
      .filter(p => p.isHotDeal)
      .sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime())
      .slice(0, 5), 
    [initialProperties]
  );
  
  const newForSale = useMemo(() =>
    initialProperties
      .filter(p => p.type === 'sale')
      .sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime())
      .slice(0, 8),
    [initialProperties]
  );

  const newForRent = useMemo(() =>
    initialProperties
      .filter(p => p.type === 'rent')
      .sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime())
      .slice(0, 8),
    [initialProperties]
  );

  const saleTitle = <>{t('latestPropertiesFor')} <span className="text-primary">{t('sale')}</span></>;
  const rentTitle = <>{t('latestPropertiesFor')} <span className="text-primary">{t('rent')}</span></>;

  return (
    <div className="flex flex-col">
      <HeroHeadlineSection />
      <HeroCarousel properties={heroProperties} />
      {recentNotifications.length > 0 && <NotificationMarquee notifications={recentNotifications} />}
      <NewLaunchesCarousel launches={initialNewLaunches} />
      <QuickLinksSection />
      <ListingsCarouselSection title={saleTitle} properties={newForSale} sectionClassName="bg-card" serverSharedImages={serverSharedImages} />
      <ListingsCarouselSection title={rentTitle} properties={newForRent} sectionClassName="bg-background" serverSharedImages={serverSharedImages} />
      <HotNewsSection news={latestNews} />
      <PropertyVideosSection properties={initialProperties} />
      <TeamSection />
      <ViewAllPropertiesSection />
    </div>
  );
}
