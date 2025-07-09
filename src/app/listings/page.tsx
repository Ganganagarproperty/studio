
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
    const propertiesSnapshot = await db.collection('properties').orderBy('createdAt', 'desc').get();
    
    const properties = propertiesSnapshot.docs.map(doc => {
      const data = doc.data();
      const createdAt = (data.createdAt as Timestamp)?.toDate().toISOString() || new Date(0).toISOString();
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
