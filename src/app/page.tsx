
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
    const notificationsSnapshot = await db.collection('notifications').limit(5).get();
    if (notificationsSnapshot.empty) {
      return null;
    }
    
    const allNotifications = notificationsSnapshot.docs.map(doc => {
        const data = doc.data();
        let createdAt: string;
        if (data.createdAt && typeof (data.createdAt as Timestamp).toDate === 'function') {
          createdAt = (data.createdAt as Timestamp).toDate().toISOString();
        } else if (typeof data.createdAt === 'string') {
            createdAt = data.createdAt;
        } else {
          createdAt = new Date(0).toISOString();
        }

        return { 
          id: doc.id,
          type: data.type || 'text',
          content: data.content || '',
          description: data.description || '',
          createdAt: createdAt,
          userId: data.userId || ''
        } as Notification;
    });

    allNotifications.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    return allNotifications[0] || null;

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
