
import { db } from '@/lib/firebase-admin';
import type { Property } from '@/lib/types';
import { ListingsClient } from '@/components/ListingsClient';
import type { Timestamp } from 'firebase-admin/firestore';

export const dynamic = 'force-dynamic';

async function getProperties() {
  if (!db) {
    console.warn("Firestore Admin is not initialized. Skipping property fetch.");
    return [];
  }

  try {
    const propertiesSnapshot = await db.collection('properties').get();
    
    const properties = propertiesSnapshot.docs.map(doc => {
      const data = doc.data();
      
      let createdAt: string;
      if (data.createdAt && typeof (data.createdAt as Timestamp).toDate === 'function') {
        createdAt = (data.createdAt as Timestamp).toDate().toISOString();
      } else if (typeof data.createdAt === 'string') {
        createdAt = data.createdAt;
      }
      else {
        createdAt = new Date(0).toISOString();
      }

      return { 
        id: doc.id,
        title: data.title || 'Untitled Property',
        type: data.type || 'sale',
        propertyType: data.propertyType || 'Unknown',
        description: data.description || '',
        price: Number(data.price) || 0,
        pricePerSqft: data.pricePerSqft,
        priceInputMode: data.priceInputMode,
        address: data.address || '',
        bedrooms: Number(data.bedrooms) || 0,
        bathrooms: Number(data.bathrooms) || 0,
        area: Number(data.area) || 0,
        length: data.length,
        width: data.width,
        areaInputMode: data.areaInputMode,
        images: Array.isArray(data.images) && data.images.length > 0 ? data.images : ['https://placehold.co/600x400.png'],
        features: data.features || [],
        isHotDeal: data.isHotDeal || false,
        createdAt 
      } as Property;
    });
    
    return properties;
  } catch (error) {
    console.error("Error fetching properties from Firestore:", error);
    return [];
  }
}

export default async function ListingsPage() {
  const properties = await getProperties();
  return <ListingsClient initialProperties={properties} />;
}
