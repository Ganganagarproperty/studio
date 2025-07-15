
import { getNewLaunch } from '@/lib/actions';
import { notFound } from 'next/navigation';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';
import Image from 'next/image';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Building, Calendar, CheckCircle, Download, FileText, MapPin, Phone, Rocket, Wrench } from 'lucide-react';
import type { Metadata, ResolvingMetadata } from 'next';

export const dynamic = 'force-dynamic';

type Props = {
  params: { id: string }
}

export async function generateMetadata(
  { params }: Props,
  parent: ResolvingMetadata
): Promise<Metadata> {
  const id = params.id
  const launch = await getNewLaunch(id)
 
  if (!launch) {
    return {
      title: 'New Launch Not Found',
      description: 'The project you are looking for does not exist.',
    }
  }

  const previousImages = (await parent).openGraph?.images || []
  const description = `View details for ${launch.title}, a new ${launch.projectType} project in ${launch.location}. Explore amenities, images, and contact Ganganagar Property for this exclusive real estate opportunity in Sri Ganganagar.`;
 
  return {
    title: `${launch.title} - New Project in ${launch.location} | Ganganagar Property`,
    description: description,
    keywords: [
      'ganganagar property', 'ganganagar real estate', 'Ganganagar new projects', 'sri ganganagar',
      'ridhi sidhi', 'new colony ganganagar', 'property dealer in sri ganganagar',
      launch.title, launch.location, launch.projectType,
    ],
    openGraph: {
      title: `${launch.title} | Ganganagar Property`,
      description: description,
      images: [launch.images[0], ...previousImages],
      type: 'article',
      url: `/new-launch/${launch.id}`,
    },
    twitter: {
      card: 'summary_large_image',
      title: `${launch.title} | Ganganagar Property`,
      description: description,
      images: [launch.images[0]],
    },
  }
}


export default async function NewLaunchDetailsPage({ params }: { params: { id: string } }) {
    const launch = await getNewLaunch(params.id);

    if (!launch) {
        notFound();
    }

    const inquiryText = `Hello, I am interested in the new launch project: "${launch.title}" (ID: ${launch.id}). Please provide more details.`;
    const whatsappUrl = `https://wa.me/919414876196?text=${encodeURIComponent(inquiryText)}`;

    return (
        <div className="bg-background">
            <div className="container py-8 md:py-12">
                <div className="grid lg:grid-cols-3 gap-8 lg:gap-12">
                    <div className="lg:col-span-2">
                        <Carousel className="w-full rounded-lg overflow-hidden shadow-lg border">
                            <CarouselContent>
                                {launch.images.map((img, index) => (
                                    <CarouselItem key={index}>
                                        <div className="aspect-video relative">
                                            <Image
                                                src={img}
                                                alt={`${launch.title} image ${index + 1}`}
                                                fill
                                                priority={index === 0}
                                                className="object-cover w-full h-full"
                                                sizes="(max-width: 768px) 100vw, 66vw"
                                            />
                                        </div>
                                    </CarouselItem>
                                ))}
                            </CarouselContent>
                            <CarouselPrevious className="absolute left-2 md:left-4 top-1/2 -translate-y-1/2 z-10 h-10 w-10 bg-black/30 hover:bg-black/60 text-white border-0 backdrop-blur-sm" />
                            <CarouselNext className="absolute right-2 md:right-4 top-1/2 -translate-y-1/2 z-10 h-10 w-10 bg-black/30 hover:bg-black/60 text-white border-0 backdrop-blur-sm" />
                        </Carousel>
                        
                        <Card className="mt-8">
                            <CardHeader>
                                <CardTitle className="text-xl md:text-2xl">About This Project</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap">
                                    {launch.description}
                                </p>
                            </CardContent>
                        </Card>
                    </div>

                    <div className="lg:col-span-1">
                        <Card className="sticky top-24">
                            <CardHeader>
                                <Badge className="bg-primary text-primary-foreground font-bold mb-3 w-fit">
                                   <Rocket className="mr-2 h-4 w-4" /> New Launch
                                </Badge>
                                <h1 className="text-2xl md:text-3xl font-headline font-bold text-primary">{launch.title}</h1>
                                
                                <div className="flex items-center gap-2 text-muted-foreground pt-2">
                                    <MapPin className="h-4 w-4" />
                                    <span>{launch.location}</span>
                                </div>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <Separator />
                                <div className="grid grid-cols-2 gap-4 text-sm">
                                    <div className="flex items-center gap-2">
                                        <Building className="h-5 w-5 text-primary"/>
                                        <div>
                                            <p className="text-muted-foreground text-xs">Project Type</p>
                                            <p className="font-semibold">{launch.projectType}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Wrench className="h-5 w-5 text-primary"/>
                                        <div>
                                            <p className="text-muted-foreground text-xs">Status</p>
                                            <p className="font-semibold">{launch.status}</p>
                                        </div>
                                    </div>
                                     {launch.reraNumber && (
                                        <div className="flex items-center gap-2">
                                            <FileText className="h-5 w-5 text-primary"/>
                                            <div>
                                                <p className="text-muted-foreground text-xs">RERA Number</p>
                                                <p className="font-semibold">{launch.reraNumber}</p>
                                            </div>
                                        </div>
                                    )}
                                </div>
                                <Separator />
                                 <div>
                                    <h3 className="font-bold mb-3">Amenities</h3>
                                    <ul className="grid grid-cols-2 gap-x-4 gap-y-2">
                                        {launch.amenities.map((feature, index) => (
                                            <li key={index} className="flex items-center gap-2 text-sm">
                                                <CheckCircle className="h-4 w-4 text-green-500" />
                                                <span className="text-muted-foreground">{feature}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                                <div className="pt-4 flex flex-col gap-3">
                                    <Button asChild size="lg" className="w-full font-bold">
                                        <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
                                            <Phone className="mr-2 h-5 w-5" />
                                            Inquire Now
                                        </a>
                                    </Button>
                                    {launch.brochureUrl && (
                                        <Button asChild variant="outline" size="lg" className="w-full">
                                            <a href={launch.brochureUrl} target="_blank" rel="noopener noreferrer">
                                                <Download className="mr-2 h-5 w-5" />
                                                Download Brochure
                                            </a>
                                        </Button>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </div>
    );
}
