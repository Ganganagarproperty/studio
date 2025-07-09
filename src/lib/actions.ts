
'use server';

import { db, auth, storageBucket } from './firebase-admin';
import type { Property, Notification, MapData, UploadFormValues, UpdatePropertyPayload, GenerateImageCaptionInput } from './types';
import { revalidatePath } from 'next/cache';

const PREMIUM_USERS = ['+919414876196', '+918290776196'];
const FREE_LISTING_LIMIT = 3;

// --- PROPERTY ACTIONS ---

export async function getProperties(): Promise<Property[]> {
  try {
    if (!db) throw new Error("Firestore not initialized.");
    const snapshot = await db.collection('properties').orderBy('createdAt', 'desc').get();
    if (snapshot.empty) return [];
    
    return snapshot.docs.map(doc => {
        const data = doc.data();
        return {
            id: doc.id,
            ...data,
            createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : new Date().toISOString(),
        } as Property;
    });
  } catch (error) {
    console.error("Error fetching properties from Firestore:", error);
    return [];
  }
}

export async function getProperty(id: string): Promise<Property | null> {
    try {
        if (!db) throw new Error("Firestore not initialized.");
        const doc = await db.collection('properties').doc(id).get();
        if (!doc.exists) return null;

        const data = doc.data()!;
        return {
            id: doc.id,
            ...data,
            createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : new Date().toISOString(),
        } as Property;
    } catch (error) {
        console.error(`Error fetching property ${id}:`, error);
        return null;
    }
}


export async function getPropertiesByIds(ids: string[]): Promise<Property[]> {
    if (!db || ids.length === 0) return [];

    try {
        // Firestore 'in' queries support up to 30 elements.
        // We chunk the IDs to handle more than 30 favorites.
        const chunks: string[][] = [];
        for (let i = 0; i < ids.length; i += 30) {
            chunks.push(ids.slice(i, i + 30));
        }

        const propertyPromises = chunks.map(async (chunk) => {
            if (chunk.length === 0) return [];
            const snapshot = await db.collection('properties').where(db.FieldPath.documentId(), 'in', chunk).get();
            if (snapshot.empty) return [];
            
            return snapshot.docs.map(doc => {
                const data = doc.data();
                return {
                    id: doc.id,
                    ...data,
                    createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : new Date().toISOString(),
                } as Property;
            });
        });

        const nestedProperties = await Promise.all(propertyPromises);
        const properties = nestedProperties.flat().filter((p): p is Property => p !== undefined);

        return properties;
    } catch (error) {
        console.error("Error fetching properties by IDs:", error);
        return [];
    }
}

export async function addPropertyAction(data: UploadFormValues, userId: string) {
    if (!db || !storageBucket) return { error: "Server not initialized." };

    try {
        const imageUrls: string[] = [];
        for (const [index, dataUri] of data.images.entries()) {
            const buffer = Buffer.from(dataUri.split(',')[1], 'base64');
            const mimeType = dataUri.split(';')[0].split(':')[1];
            const fileExtension = mimeType.split('/')[1];
            const filePath = `properties/${userId}/${Date.now()}-${index}.${fileExtension}`;
            
            const file = storageBucket.file(filePath);
            await file.save(buffer, {
                metadata: { contentType: mimeType },
            });
            const [url] = await file.getSignedUrl({ action: 'read', expires: '03-09-2491' });
            imageUrls.push(url);
        }

        const propertyData = {
            ...data,
            images: imageUrls,
            features: data.keyFeatures.split(',').map(f => f.trim()).filter(Boolean),
            userId,
            createdAt: new Date(),
        };
        // Omit keyFeatures from the final object saved to DB
        const { keyFeatures, ...finalPropertyData } = propertyData;

        const docRef = await db.collection('properties').add(finalPropertyData);

        revalidatePath('/');
        revalidatePath('/listings');
        revalidatePath('/my-properties');
        
        return { success: 'Property submitted successfully!', propertyId: docRef.id };
    } catch (error: any) {
        console.error("Error in addPropertyAction:", error);
        return { error: error.message || 'Failed to submit property.' };
    }
}

export async function updatePropertyAction(propertyId: string, data: UpdatePropertyPayload, userId: string) {
    if (!db) return { error: "Server not initialized." };
    try {
        const docRef = db.collection('properties').doc(propertyId);
        const doc = await docRef.get();
        if (!doc.exists || doc.data()?.userId !== userId) {
            return { error: "Property not found or permission denied." };
        }
        
        const propertyData = {
            ...data,
            features: data.keyFeatures.split(',').map(f => f.trim()).filter(Boolean),
        };
        const { keyFeatures, ...finalPropertyData } = propertyData;

        await docRef.update(finalPropertyData);

        revalidatePath(`/property/${propertyId}`);
        revalidatePath('/my-properties');

        return { success: 'Property updated successfully!', propertyId };
    } catch (error: any) {
        console.error(`Error updating property ${propertyId}:`, error);
        return { error: error.message || "Failed to update property." };
    }
}

export async function deletePropertyAction(propertyId: string, userId: string) {
    if (!db || !storageBucket) return { error: "Server not initialized." };
    try {
        const docRef = db.collection('properties').doc(propertyId);
        const doc = await docRef.get();
        if (!doc.exists || doc.data()?.userId !== userId) {
            return { error: "Property not found or permission denied." };
        }

        const images = doc.data()?.images || [];
        for (const imageUrl of images) {
            try {
                const url = new URL(imageUrl);
                const pathName = decodeURIComponent(url.pathname.substring(url.pathname.indexOf('/o/') + 3));
                await storageBucket.file(pathName).delete();
            } catch (storageError) {
                console.error(`Failed to delete image ${imageUrl} from storage:`, storageError);
            }
        }

        await docRef.delete();
        revalidatePath('/my-properties');
        return { success: 'Property deleted successfully.' };
    } catch (error: any) {
        console.error(`Error deleting property ${propertyId}:`, error);
        return { error: error.message || "Failed to delete property." };
    }
}

export async function getMyProperties(userId: string): Promise<Property[]> {
    try {
        if (!db) throw new Error("Firestore not initialized.");
        // Query without sorting first to avoid composite index requirement
        const snapshot = await db.collection('properties').where('userId', '==', userId).get();
        if (snapshot.empty) return [];

        const properties = snapshot.docs.map(doc => {
            const data = doc.data();
            return {
                id: doc.id,
                ...data,
                createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : new Date().toISOString(),
            } as Property;
        });

        // Sort properties by creation date descending in code
        properties.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
        
        return properties;
    } catch (error) {
        console.error(`Error fetching properties for user ${userId}:`, error);
        return [];
    }
}


// --- NOTIFICATION ACTIONS ---

export async function getRecentNotifications(): Promise<Notification[]> {
    try {
        if (!db) return [];
        
        const today = new Date();
        const twoDaysAgo = new Date(today);
        twoDaysAgo.setDate(twoDaysAgo.getDate() - 2);
        twoDaysAgo.setHours(0, 0, 0, 0);

        const snapshot = await db.collection('notifications')
            .where('createdAt', '>=', twoDaysAgo)
            .orderBy('createdAt', 'desc')
            .get();
            
        if (snapshot.empty) return [];

        return snapshot.docs.map(doc => {
            const data = doc.data();
            return {
                id: doc.id,
                ...data,
                createdAt: data.createdAt.toDate().toISOString(),
            } as Notification;
        });
    } catch (error) {
        console.error("Error fetching recent notifications:", error);
        return [];
    }
}

export async function getNotifications(): Promise<Notification[]> {
    try {
        if (!db) throw new Error("Firestore not initialized.");
        const snapshot = await db.collection('notifications').orderBy('createdAt', 'desc').get();
        if (snapshot.empty) return [];

        return snapshot.docs.map(doc => {
            const data = doc.data();
            return {
                id: doc.id,
                ...data,
                createdAt: data.createdAt.toDate().toISOString(),
            } as Notification;
        });
    } catch (error) {
        console.error("Error fetching notifications:", error);
        return [];
    }
}

export async function addNotificationAction(formData: FormData, userId: string) {
    if (!db || !storageBucket) return { error: "Server not initialized." };

    try {
        const type = formData.get('type') as Notification['type'];
        let content = '';
        const description = formData.get('description') as string | undefined;

        if (type === 'text') {
            content = formData.get('textContent') as string;
        } else {
            const fileData = formData.get('file') as File;
            if (!fileData) return { error: 'No file provided for media notification.' };
            
            const buffer = Buffer.from(await fileData.arrayBuffer());
            const filePath = `notifications/${Date.now()}-${fileData.name}`;
            
            const file = storageBucket.file(filePath);
            await file.save(buffer, { metadata: { contentType: fileData.type } });
            
            const [url] = await file.getSignedUrl({ action: 'read', expires: '03-09-2491' });
            content = url;
        }
        
        const notificationData: Omit<Notification, 'id' | 'createdAt'> = {
            type,
            content,
            description: description || '',
            userId,
        };

        await db.collection('notifications').add({
            ...notificationData,
            createdAt: new Date(),
        });

        revalidatePath('/notifications');
        revalidatePath('/'); // For the marquee
        return { success: 'News posted successfully!' };

    } catch (error: any) {
        console.error("Error adding notification:", error);
        return { error: error.message || 'Failed to post news.' };
    }
}


export async function editNotificationAction(notificationId: string, newContent: string, userId: string) {
    if (!db) return { error: "Server not initialized." };
    try {
        const docRef = db.collection('notifications').doc(notificationId);
        // Add permission check if needed
        await docRef.update({ description: newContent });
        
        const updatedDoc = await docRef.get();
        const data = updatedDoc.data()!;

        revalidatePath('/notifications');
        return {
            success: 'News item updated.',
            notification: {
                id: updatedDoc.id,
                ...data,
                createdAt: data.createdAt.toDate().toISOString(),
            } as Notification
        };
    } catch (error: any) {
        return { error: error.message || 'Failed to update news item.' };
    }
}

export async function deleteNotificationAction(notificationId: string, userId: string) {
    if (!db) return { error: "Server not initialized." };
    try {
        // Add permission/ownership check here before deleting
        await db.collection('notifications').doc(notificationId).delete();
        revalidatePath('/notifications');
        return { success: 'News item deleted.' };
    } catch (error: any) {
        return { error: error.message || 'Failed to delete news item.' };
    }
}


// --- MAP ACTIONS ---

export async function getMaps(): Promise<MapData[]> {
    try {
        if (!db) return [];
        const snapshot = await db.collection('maps').orderBy('name').get();
        if (snapshot.empty) return [];
        
        return snapshot.docs.map(doc => {
            const data = doc.data();
            return {
                id: doc.id,
                name: data.name,
                image: data.image,
                createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : undefined,
            } as MapData;
        });
    } catch (error) {
        console.error("Error fetching maps:", error);
        return [];
    }
}

export async function addMapAction(formData: FormData, userId: string) {
     if (!db || !storageBucket) return { error: "Server not initialized." };
    try {
        const name = formData.get('name') as string;
        const fileData = formData.get('file') as File;

        const buffer = Buffer.from(await fileData.arrayBuffer());
        const filePath = `maps/${Date.now()}-${fileData.name}`;
        
        const file = storageBucket.file(filePath);
        await file.save(buffer, { metadata: { contentType: fileData.type } });
        const [url] = await file.getSignedUrl({ action: 'read', expires: '03-09-2491' });

        const docRef = await db.collection('maps').add({
            name,
            image: url,
            createdAt: new Date(),
            userId,
        });

        revalidatePath('/map');
        const newDoc = await docRef.get();
        const newMapData = newDoc.data()!;

        return {
            success: 'Map added!',
            newMap: {
                id: docRef.id,
                ...newMapData,
                createdAt: newMapData.createdAt.toDate().toISOString(),
            } as MapData
        };
    } catch (error: any) {
        return { error: error.message || 'Failed to add map.' };
    }
}

export async function updateMapAction(formData: FormData, userId: string) {
    if (!db || !storageBucket) return { error: "Server not initialized." };
    try {
        const mapId = formData.get('mapId') as string;
        const name = formData.get('name') as string;
        const fileData = formData.get('file') as File | null;
        
        const docRef = db.collection('maps').doc(mapId);
        const updateData: { name: string; image?: string } = { name };

        if (fileData) {
            const buffer = Buffer.from(await fileData.arrayBuffer());
            const filePath = `maps/${Date.now()}-${fileData.name}`;
            const file = storageBucket.file(filePath);
            await file.save(buffer, { metadata: { contentType: fileData.type } });
            const [url] = await file.getSignedUrl({ action: 'read', expires: '03-09-2491' });
            updateData.image = url;
        }

        await docRef.update(updateData);
        revalidatePath('/map');
        
        const updatedDoc = await docRef.get();
        const data = updatedDoc.data()!;

        return {
            success: 'Map updated!',
            map: {
                id: updatedDoc.id,
                ...data,
                createdAt: data.createdAt.toDate().toISOString(),
            } as MapData
        };
    } catch (error: any) {
        return { error: error.message || 'Failed to update map.' };
    }
}

export async function deleteMapAction(mapId: string, userId: string) {
    if (!db) return { error: "Server not initialized." };
    try {
        await db.collection('maps').doc(mapId).delete();
        revalidatePath('/map');
        return { success: 'Map deleted successfully.' };
    } catch (error: any) {
        return { error: error.message || "Failed to delete map." };
    }
}


// --- USER & MISC ACTIONS ---

export async function checkUserStatus(userId: string) {
    if (!db || !auth) return { error: "Server not initialized." };
    try {
        const userRecord = await auth.getUser(userId);
        const userPhone = userRecord.phoneNumber;
        const isPremium = userPhone ? PREMIUM_USERS.includes(userPhone) : false;

        if (isPremium) {
            return { hasReachedLimit: false, isPremium: true };
        }

        const snapshot = await db.collection('properties').where('userId', '==', userId).get();
        const hasReachedLimit = snapshot.size >= FREE_LISTING_LIMIT;

        return { hasReachedLimit, isPremium: false };
    } catch (error: any) {
        console.error("Error checking user status:", error);
        return { error: error.message || "Could not verify user status." };
    }
}


export async function generateCaptionAction(input: GenerateImageCaptionInput) {
  console.log('AI Caption Generation is in mock mode.');
  if (!input.photoDataUri || !input.propertyType || !input.keyFeatures) {
    return { error: 'Invalid input for mock AI generation.' };
  }
  return { caption: `This is a fantastic mock description for a ${input.propertyType} with features like: ${input.keyFeatures}. A truly great opportunity!` };
}
