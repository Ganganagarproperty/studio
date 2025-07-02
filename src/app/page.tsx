import { HomeClient } from '@/components/HomeClient';
import { collection, getDocs, query, orderBy, Timestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { Property } from '@/lib/types';
import { properties as sampleProperties } from '@/lib/data';

interface GetPropertiesResult {
  properties: Property[];
  source: 'firestore' | 'sample';
}

async function getProperties(): Promise<GetPropertiesResult> {
  try {
    const propertiesCollection = collection(db, 'properties');
    const q = query(propertiesCollection, orderBy('createdAt', 'desc'));
    const querySnapshot = await getDocs(q);
    
    if (querySnapshot.docs.length > 0) {
      const dbProperties: Property[] = querySnapshot.docs.map(doc => {
        const data = doc.data();
        const createdAt = data.createdAt;
        // Firebase Timestamps are not serializable, so we convert them to strings
        const serializedCreatedAt = createdAt instanceof Timestamp 
          ? createdAt.toDate().toISOString() 
          : (typeof createdAt === 'string' ? createdAt : new Date().toISOString());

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
  const { properties, source } = await getProperties();
  return <HomeClient initialProperties={properties} source={source} />;
}
