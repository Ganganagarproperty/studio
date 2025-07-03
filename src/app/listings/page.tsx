
import { ListingsClient } from '@/components/ListingsClient';
import { collection, getDocs, query, orderBy, Timestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { Property } from '@/lib/types';
import { properties as sampleProperties } from '@/lib/data';

async function getProperties() {
  try {
    const propertiesCollection = collection(db, 'properties');
    const q = query(propertiesCollection, orderBy('createdAt', 'desc'));
    const querySnapshot = await getDocs(q);
    
    if (querySnapshot.docs.length > 0) {
      const dbProperties: Property[] = querySnapshot.docs.map(doc => {
        const data = doc.data();
        const createdAt = data.createdAt;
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
      return dbProperties;
    } else {
      return sampleProperties;
    }
  } catch (error) {
    console.error("Error fetching properties, falling back to sample data:", error);
    return sampleProperties;
  }
}

export default async function ListingsPage() {
  const properties = await getProperties();
  return <ListingsClient initialProperties={properties} />;
}
