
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
    // Removed orderBy to prevent potential Firestore internal errors. Sorting is handled client-side.
    const propertiesSnapshot = await db.collection('properties').limit(20).get();
    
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
    // Fetch latest 5 notifications and sort in code to be more robust.
    const notificationsSnapshot = await db.collection('notifications').orderBy('createdAt', 'desc').limit(1).get();
    if (notificationsSnapshot.empty) {
      return null;
    }
    const doc = notificationsSnapshot.docs[0];
    const data = doc.data();
    
    let createdAt: string;
    if (data.createdAt && typeof (data.createdAt as Timestamp).toDate === 'function') {
      createdAt = (data.createdAt as Timestamp).toDate().toISOString();
    } else if (typeof data.createdAt === 'string') {
        createdAt = data.createdAt;
    } else {
      createdAt = new Date(0).toISOString();
    }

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
