
import { getProperty, getProperties } from '@/lib/actions';
import type { Property } from '@/lib/types';
import { notFound } from 'next/navigation';
import { PropertyDetailsClient } from './_components/PropertyDetailsClient';

export const dynamic = 'force-dynamic';

async function getSimilarProperties(mainProperty: Property): Promise<Property[]> {
    if (!mainProperty) return [];
    try {
        const allProperties = await getProperties();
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

    if (!property) {
        notFound();
    }
    
    const similarProperties = await getSimilarProperties(property);

    return <PropertyDetailsClient property={property} similarProperties={similarProperties} />;
}
