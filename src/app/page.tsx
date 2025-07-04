
import { HomeClient } from '@/components/HomeClient';
import { adminDb } from '@/lib/firebase-admin';
import type { Property } from '@/lib/types';
import { properties as sampleProperties } from '@/lib/data';
import type { Timestamp } from 'firebase-admin/firestore';

export const dynamic = 'force-dynamic';

interface GetPropertiesResult {
  properties: Property[];
  source: 'firestore' | 'sample';
}

async function getProperties(): Promise<GetPropertiesResult> {
  // If adminDb is not initialized, fall back to sample data.
  // This allows the build to succeed even if credentials are not present.
  if (!adminDb) {
    // This warning will show during local dev if .env is missing,
    // and on the server during build, which is expected.
    // console.warn('Firebase Admin not initialized, falling back to sample data for build.');
    return { properties: sampleProperties, source: 'sample' };
  }
  try {
    const propertiesCollection = adminDb.collection('properties');
    const q = propertiesCollection.orderBy('createdAt', 'desc');
    const querySnapshot = await q.get();
    
    if (!querySnapshot.empty) {
      const dbProperties: Property[] = querySnapshot.docs.map(doc => {
        const data = doc.data();
        const createdAt = data.createdAt as Timestamp;
        // Firebase Timestamps are not serializable, so we convert them to strings
        const serializedCreatedAt = createdAt
          ? createdAt.toDate().toISOString() 
          : new Date().toISOString();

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
          createdAt: serializedCreatedAt,
        } as Property;
      });
      return { properties: dbProperties, source: 'firestore' };
    } else {
      // Fallback to sample data if Firestore is empty to ensure the page renders
      return { properties: sampleProperties, source: 'sample' };
    }
  } catch (error) {
    console.error("Error fetching properties on server, falling back to sample data:", error);
    // In case of an error (e.g., permissions), fall back to sample data
    return { properties: sampleProperties, source: 'sample' };
  }
}

export default async function Home() {
  const { properties } = await getProperties();
  return <HomeClient initialProperties={properties} />;
}
