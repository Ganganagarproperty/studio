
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
    // Removed orderBy to prevent potential Firestore internal errors. Sorting is handled client-side.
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
        // Fallback for unexpected formats
        createdAt = new Date(0).toISOString();
      }

      return { id: doc.id, ...data, createdAt } as Property;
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
