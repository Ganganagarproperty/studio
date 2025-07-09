
'use server';

import type { UploadFormValues, Notification, MapData, UpdatePropertyPayload, GenerateImageCaptionInput } from './types';
import { db } from './firebase-admin';
import type { Property } from './types';

export async function getProperties(): Promise<Property[]> {
  try {
    if (!db) {
        console.log("Firestore not initialized, returning empty array for properties.");
        return [];
    }
    const snapshot = await db.collection('properties').get();
    if (snapshot.empty) {
      return [];
    }
    const properties: Property[] = [];
    snapshot.forEach(doc => {
        const data = doc.data();
        properties.push({
            id: doc.id,
            ...data,
            // Ensure createdAt is a string if it exists as a Timestamp
            createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : new Date().toISOString(),
        } as Property);
    });
    return properties;
  } catch (error) {
    console.error("Error fetching properties from Firestore:", error);
    return []; // Return empty array on error to prevent crashes
  }
}

export async function getLatestNotification(): Promise<Notification | null> {
    try {
        if (!db) {
            console.log("Firestore not initialized, returning null for notification.");
            return null;
        }
        const snapshot = await db.collection('notifications')
            .orderBy('createdAt', 'desc')
            .limit(1)
            .get();

        if (snapshot.empty) {
            return null;
        }
        const doc = snapshot.docs[0];
        const data = doc.data();

        return {
            id: doc.id,
            ...data,
            createdAt: data.createdAt.toDate().toISOString(),
        } as Notification;
    } catch (error) {
        console.error("Error fetching latest notification:", error);
        return null;
    }
}


// --- Mocked/Disabled Actions ---

export async function checkUserStatus(userId: string) {
    console.log("checkUserStatus called in local mode.");
    return { hasReachedLimit: false, isPremium: true };
}

export async function addPropertyAction(data: UploadFormValues, userId: string) {
    console.log("addPropertyAction called in local mode with data:", data.title);
    return { success: 'Property submitted successfully! (Local Mode)', propertyId: `local-${Date.now()}` };
}

export async function updatePropertyAction(propertyId: string, data: UpdatePropertyPayload, userId: string) {
    console.log(`updatePropertyAction called in local mode for property ${propertyId} with data:`, data.title);
    return { success: 'Property updated successfully! (Local Mode)', propertyId: propertyId };
}

export async function generateCaptionAction(input: GenerateImageCaptionInput) {
  console.log('AI Caption Generation is in mock mode.');
  if (!input.photoDataUri || !input.propertyType || !input.keyFeatures) {
    return { error: 'Invalid input for mock AI generation.' };
  }
  return { caption: `This is a fantastic mock description for a ${input.propertyType} with features like: ${input.keyFeatures}. A truly great opportunity!` };
}

export async function deletePropertyAction(propertyId: string, userId: string) {
  console.log(`deletePropertyAction called in local mode for property ${propertyId}`);
  return { error: 'Deletion is disabled in local data mode.' };
}

export async function addNotificationAction(formData: FormData, userId: string) {
    console.log("addNotificationAction called in local mode.");
    return { error: "Adding notifications is disabled in local data mode." };
}

export async function getNotificationsAction() {
    console.log("getNotificationsAction called in local mode.");
    // This now has a live implementation above, but we keep this mock for other pages if needed.
    return { notifications: [] };
}

export async function addMapAction(formData: FormData, userId: string) {
    console.log("addMapAction called in local mode.");
    return { error: "Adding maps is disabled in local data mode." };
}

export async function getMapsAction() {
    console.log("getMapsAction called in local mode.");
    return { maps: [] };
}

export async function deleteNotificationAction(notificationId: string, userId: string) {
    console.log(`deleteNotificationAction called for ${notificationId} in local mode.`);
    return { error: "Deleting notifications is disabled in local data mode." };
}

export async function editNotificationAction(notificationId: string, newContent: string, userId: string) {
    console.log(`editNotificationAction called for ${notificationId} in local mode.`);
    return { error: "Editing notifications is disabled in local data mode." };
}

export async function deleteMapAction(mapId: string, userId: string) {
    console.log(`deleteMapAction called for ${mapId} in local mode.`);
    return { error: "Deleting maps is disabled in local data mode." };
}

export async function updateMapAction(formData: FormData, userId: string) {
    console.log("updateMapAction called in local mode.");
    return { error: "Updating maps is disabled in local data mode." };
}
