
import { getProperty, getProperties } from '@/lib/actions';
import type { Property } from '@/lib/types';
import { notFound } from 'next/navigation';
import { PropertyDetailsClient } from './_components/PropertyDetailsClient';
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
  const property = await getProperty(id)
 
  if (!property) {
    return {
      title: 'Property Not Found',
      description: 'The property you are looking for does not exist.',
    }
  }

  const previousImages = (await parent).openGraph?.images || []
  const description = `View details for ${property.title}, a ${property.propertyType} for ${property.type} in ${property.address}. ${property.priceOnRequest ? 'Price: Ask.' : `Price: ₹${property.price.toLocaleString('en-IN')}.`}`;
 
  return {
    title: `${property.title} | Ganganagar Property`,
    description: description,
    keywords: [
      'ganganagar property', 'properties in sri ganganagar', 'property dealer in sri ganganagar',
      'ganganagar pin code', 'jawahar nagar', 'purani abadi', 'buy in ganganagar',
      'ganganagar real estate', 'sri ganganagar real estate', 'ridhi sidhi', 'soham shah',
      property.title, property.address, property.propertyType
    ],
    openGraph: {
      title: property.title,
      description: description,
      images: [property.images[0], ...previousImages],
      type: 'article', // More specific than 'website'
    },
    twitter: {
      card: 'summary_large_image',
      title: property.title,
      description: description,
      images: [property.images[0]],
    },
  }
}

async function getSimilarProperties(mainProperty: Property): Promise<Property[]> {
    if (!mainProperty) return [];
    try {
        const { properties: allProperties } = await getProperties(); // Correctly destructure here
        const similar = allProperties.filter(p =>
            p.propertyType === mainProperty.propertyType && p.id !== mainProperty.id
        ).slice(0, 4);
        return similar;
    } catch (error) {
        console.error("Error fetching similar properties:", error);
        return [];
    }
}

export default async function PropertyDetailsPage({ params }: { params: { id: string }}) {
    const property = await getProperty(params.id);

    if (!property || property.status !== 'approved') {
        notFound();
    }
    
    const similarProperties = await getSimilarProperties(property);

    return <PropertyDetailsClient property={property} similarProperties={similarProperties} />;
}
