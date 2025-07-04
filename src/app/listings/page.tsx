
import { ListingsClient } from '@/components/ListingsClient';
import { properties as sampleProperties } from '@/lib/data';
import { adminDb } from '@/lib/firebase-admin';
import type { Property } from '@/lib/types';
import type { Timestamp } from 'firebase-admin/firestore';

export const dynamic = 'force-dynamic';

async function getProperties(): Promise<Property[]> {
  if (!adminDb) {
    // This fallback is crucial for the build process where server-side secrets are not available.
    return sampleProperties;
  }
  try {
    const propertiesSnapshot = await adminDb.collection('properties').orderBy('createdAt', 'desc').get();
    
    if (propertiesSnapshot.empty) {
        // If Firestore is empty, return sample data for a better first-time experience.
        return sampleProperties;
    }

    const properties: Property[] = propertiesSnapshot.docs.map(doc => {
        const data = doc.data();
        const createdAt = data.createdAt as Timestamp;
        
        return {
            id: doc.id,
            title: data.title || '',
            type: data.type || 'sale',
            propertyType: data.propertyType || '',
            description: data.description || '',
            price: data.price || 0,
            address: data.address || '',
            bedrooms: data.bedrooms || 0,
            bathrooms: data.bathrooms || 0,
            area: data.area || 0,
            images: data.images || [],
            features: data.features || [],
            isHotDeal: data.isHotDeal || false,
            createdAt: createdAt?.toDate().toISOString() || new Date().toISOString(),
        };
    });
    return properties;

  } catch (error) {
    console.error("Error fetching properties from Firestore:", error);
    // In case of an error, fallback to sample data so the build doesn't fail.
    return sampleProperties;
  }
}

export default async function ListingsPage() {
  const properties = await getProperties();
  return <ListingsClient initialProperties={properties} />;
}
