
import { HomeClient } from '@/components/HomeClient';
import { adminDb } from '@/lib/firebase-admin';
import type { Property, Notification } from '@/lib/types';
import type { Timestamp } from 'firebase-admin/firestore';

// This tells Next.js to always render this page dynamically,
// ensuring it fetches the latest data from the database on every request.
export const dynamic = 'force-dynamic';

async function getProperties() {
  // If the admin SDK isn't initialized (e.g., during build), return an empty array.
  // Dynamic rendering will ensure it's available on user request.
  if (!adminDb) {
    return [];
  }

  try {
    // We fetch a set of the latest properties to populate the various carousels on the homepage.
    const propertiesSnapshot = await adminDb.collection('properties').orderBy('createdAt', 'desc').limit(20).get();
    
    const properties = propertiesSnapshot.docs.map(doc => {
      const data = doc.data();
      // Convert Firestore Timestamp to a string for the client component
      const createdAt = (data.createdAt as Timestamp)?.toDate().toISOString() || new Date(0).toISOString();
      return { id: doc.id, ...data, createdAt } as Property;
    });
    
    return properties;
  } catch (error) {
    console.error("Error fetching properties from Firestore for homepage:", error);
    // Return an empty array in case of an error to prevent the page from crashing.
    return [];
  }
}

async function getLatestNotification(): Promise<Notification | null> {
  if (!adminDb) {
    return null;
  }
  try {
    const notificationsSnapshot = await adminDb.collection('notifications').orderBy('createdAt', 'desc').limit(1).get();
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
