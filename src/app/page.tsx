
import { HomeClient } from '@/components/HomeClient';
import { db } from '@/lib/firebase-admin';
import type { Property, Notification } from '@/lib/types';
import type { Timestamp } from 'firebase-admin/firestore';

export const dynamic = 'force-dynamic';

async function getProperties() {
  if (!db) {
    console.warn("Firestore Admin is not initialized. Skipping property fetch.");
    return [];
  }

  try {
    const propertiesSnapshot = await db.collection('properties').orderBy('createdAt', 'desc').limit(20).get();
    
    const properties = propertiesSnapshot.docs.map(doc => {
      const data = doc.data();
      const createdAt = (data.createdAt as Timestamp)?.toDate().toISOString() || new Date(0).toISOString();
      return { id: doc.id, ...data, createdAt } as Property;
    });
    
    return properties;
  } catch (error) {
    console.error("Error fetching properties from Firestore for homepage:", error);
    return [];
  }
}

async function getLatestNotification(): Promise<Notification | null> {
  if (!db) {
    console.warn("Firestore Admin is not initialized. Skipping notification fetch.");
    return null;
  }
  try {
    const notificationsSnapshot = await db.collection('notifications').orderBy('createdAt', 'desc').limit(1).get();
    if (notificationsSnapshot.empty) {
      return null;
    }
    const doc = notificationsSnapshot.docs[0];
    const data = doc.data();
    const createdAt = (data.createdAt as Timestamp)?.toDate().toISOString() || new Date(0).toISOString();

    return { id: doc.id, ...data, createdAt } as Notification;

  } catch (error) {
    console.error("Error fetching latest notification:", error);
    return null;
  }
}

export default async function Home() {
  const properties = await getProperties();
  const latestNotification = await getLatestNotification();
  return <HomeClient initialProperties={properties} latestNotification={latestNotification} />;
}
