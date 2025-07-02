import { db } from '@/lib/firebase';
import { collection, getDocs, query, orderBy } from 'firebase/firestore';
import type { Property } from '@/lib/types';
import { properties as sampleProperties } from '@/lib/data';
import { HomeClient } from '@/components/HomeClient';

async function getProperties(): Promise<Property[]> {
  try {
    const propertiesCollection = collection(db, 'properties');
    const q = query(propertiesCollection, orderBy('createdAt', 'desc'));
    const querySnapshot = await getDocs(q);
    
    const dbProperties: Property[] = querySnapshot.docs.map(doc => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data
      } as Property;
    });
    
    if (dbProperties.length > 0) {
      return dbProperties;
    }
    // Fallback to sample data if database is empty
    return sampleProperties;
  } catch (error) {
    // This can happen if Firebase settings are incorrect or network fails
    console.error("Error fetching properties, falling back to sample data:", error);
    return sampleProperties;
  }
}

export default async function Home() {
  const allProperties = await getProperties();
  return <HomeClient allProperties={allProperties} />;
}
