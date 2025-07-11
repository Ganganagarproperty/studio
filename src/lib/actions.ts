
'use server';

import { db, auth, storageBucket } from './firebase-admin';
import type { Property, Notification, MapData, UpdatePropertyPayload } from './types';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';

const PREMIUM_USERS = ['+919414876196', '+918290776196'];
const FREE_LISTING_LIMIT = 3;

// --- PROPERTY ACTIONS ---

export async function getProperties(): Promise<Property[]> {
  try {
    if (!db) throw new Error("Firestore not initialized.");
    const snapshot = await db.collection('properties').orderBy('createdAt', 'desc').get();
    
    if (snapshot.empty) return [];
    
    const properties = snapshot.docs.map(doc => {
        const data = doc.data();
        return {
            id: doc.id,
            ...data,
            createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : new Date(0).toISOString(),
        } as Property;
    });

    return properties;
  } catch (error) {
    console.error("Error fetching properties from Firestore:", error);
    // If the query with orderBy fails (e.g., due to missing composite index), fallback to fetching without ordering.
    // This is a temporary safeguard. The ideal solution is to ensure the Firestore index exists.
    try {
        console.log("Falling back to fetching properties without ordering.");
        const snapshot = await db.collection('properties').get();
        if (snapshot.empty) return [];
        
        const properties = snapshot.docs.map(doc => {
            const data = doc.data();
            return {
                id: doc.id,
                ...data,
                createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : new Date(0).toISOString(),
            } as Property;
        });

        properties.sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime());
        return properties;
    } catch (fallbackError) {
        console.error("Error in fallback property fetch:", fallbackError);
        return [];
    }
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
        const propertyPromises = ids.map(id => db.collection('properties').doc(id).get());
        const docSnapshots = await Promise.all(propertyPromises);

        const propertiesMap = new Map<string, Property>();
        docSnapshots.forEach(doc => {
            if (doc.exists) {
                const data = doc.data()!;
                propertiesMap.set(doc.id, {
                    id: doc.id,
                    ...data,
                    createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : new Date().toISOString(),
                } as Property);
            }
        });
        
        // Return properties in the same order as the original `ids` array
        return ids.map(id => propertiesMap.get(id)).filter(Boolean) as Property[];

    } catch (error) {
        console.error("Error fetching properties by IDs:", error);
        return [];
    }
}

const booleanFromString = z.preprocess((val) => {
    if (typeof val === 'string') return val === 'true';
    return val;
}, z.boolean());


// Schema for data coming from FormData
const propertyUploadSchema = z.object({
  type: z.enum(["sale", "rent"]),
  propertyType: z.string().min(1, { message: "Please select a property type." }),
  title: z.string().min(5, { message: "Title must be at least 5 characters." }),
  description: z.string().min(10, { message: "Description must be at least 10 characters." }).max(1000, "Description is too long."),
  price: z.coerce.number().min(0, { message: "Price must be a positive number." }),
  pricePerSqft: z.coerce.number().optional().nullable(),
  priceInputMode: z.enum(["total", "perSqft"]).default('total'),
  isNegotiable: booleanFromString,
  address: z.string().min(5, { message: "Address is required." }),
  bedrooms: z.coerce.number().min(0).max(10),
  bathrooms: z.coerce.number().min(0).max(10),
  area: z.coerce.number().min(1, { message: "Area must be a positive number." }),
  length: z.coerce.number().optional().nullable(),
  width: z.coerce.number().optional().nullable(),
  areaInputMode: z.enum(["sqft", "dimensions"]).default('sqft'),
  keyFeatures: z.string().min(5, { message: "Please list at least one key feature." }),
  isHotDeal: booleanFromString,
});


export async function addPropertyAction(formData: FormData, userId: string) {
    if (!db || !storageBucket) return { error: "Server not initialized." };

    try {
        // 1. Extract and validate data from FormData
        const rawData = Object.fromEntries(formData.entries());
        const validation = propertyUploadSchema.safeParse(rawData);

        if (!validation.success) {
             const formattedErrors = validation.error.format();
             console.error("Zod validation failed:", formattedErrors);
             return { error: `Invalid data provided. First error: ${validation.error.issues[0].message}` };
        }
        
        // 2. Check if user is premium or has reached their listing limit
        const userRecord = await auth.getUser(userId);
        const userPhone = userRecord.phoneNumber;
        const isPremium = userPhone ? PREMIUM_USERS.includes(userPhone) : false;

        if (!isPremium) {
            const userProperties = await db.collection('properties').where('userId', '==', userId).get();
            if (userProperties.size >= FREE_LISTING_LIMIT) {
                return { error: 'You have reached your listing limit. Please contact support to upgrade.' };
            }
        }
        
        // 3. Extract images and upload to Firebase Storage
        const imageUrls: string[] = [];
        const imageFiles = Array.from(formData.entries())
            .filter(([key]) => key.startsWith('image_'))
            .map(([, value]) => value as File);

        if (imageFiles.length === 0) {
            return { error: 'Please upload at least one image.' };
        }

        for (const [index, fileData] of imageFiles.entries()) {
            const buffer = Buffer.from(await fileData.arrayBuffer());
            const filePath = `properties/${userId}/${Date.now()}-${index}-${fileData.name}`;
            
            const file = storageBucket.file(filePath);
            await file.save(buffer, {
                metadata: { contentType: fileData.type },
            });
            const [url] = await file.getSignedUrl({ action: 'read', expires: '03-09-2491' });
            imageUrls.push(url);
        }

        // 4. Prepare data for Firestore
        const propertyData = {
            ...validation.data, // use validated data
            images: imageUrls,
            features: validation.data.keyFeatures.split(',').map(f => f.trim()).filter(Boolean),
            userId,
            createdAt: new Date(),
        };
        const { keyFeatures, ...finalPropertyData } = propertyData;

        // 5. Save to Firestore
        const docRef = await db.collection('properties').add(finalPropertyData);

        // 6. Revalidate paths
        revalidatePath('/');
        revalidatePath('/listings');
        revalidatePath('/my-properties');
        
        return { success: 'Property submitted successfully!', propertyId: docRef.id };
    } catch (error: any) {
        console.error("Error in addPropertyAction:", error);
        return { error: error.message || 'Failed to submit property.' };
    }
}


const updatePropertyFormSchema = z.object({
  type: z.enum(["sale", "rent"]),
  propertyType: z.string().min(1),
  title: z.string().min(5),
  description: z.string().min(10).max(1000),
  price: z.coerce.number().min(0),
  pricePerSqft: z.coerce.number().optional(),
  priceInputMode: z.enum(['total', 'perSqft']).default('total'),
  isNegotiable: z.boolean().default(false),
  address: z.string().min(5),
  bedrooms: z.coerce.number().min(0).max(10),
  bathrooms: z.coerce.number().min(0).max(10),
  area: z.coerce.number().min(1),
  length: z.coerce.number().optional(),
  width: z.coerce.number().optional(),
  areaInputMode: z.enum(['sqft', 'dimensions']).default('sqft'),
  keyFeatures: z.string().min(1),
  isHotDeal: z.boolean().default(false),
});


export async function updatePropertyAction(propertyId: string, data: UpdatePropertyPayload, userId: string) {
    if (!db) return { error: "Server not initialized." };
    try {
        const validation = updatePropertyFormSchema.safeParse(data);
        if (!validation.success) {
            return { error: "Invalid data provided." };
        }

        const docRef = db.collection('properties').doc(propertyId);
        const doc = await docRef.get();
        if (!doc.exists || doc.data()?.userId !== userId) {
            return { error: "Property not found or permission denied." };
        }
        
        const propertyData = {
            ...validation.data,
            features: validation.data.keyFeatures.split(',').map(f => f.trim()).filter(Boolean),
        };
        const { keyFeatures, ...finalPropertyData } = propertyData;

        await docRef.update(finalPropertyData);

        revalidatePath(`/property/${propertyId}`);
        revalidatePath('/my-properties');
        revalidatePath('/listings');
        revalidatePath('/');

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
        revalidatePath('/listings');
        revalidatePath('/');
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

export async function generateCaptionAction(
  input: any
): Promise<{ caption?: string; error?: string }> {
  // This is a mock implementation because Genkit isn't set up.
  console.log('AI Caption Generation is in mock mode.');

  const { propertyType, keyFeatures } = input;
  const caption = `This is a fantastic mock description for a ${propertyType} with features like: ${keyFeatures}. A truly great opportunity!`;

  return { caption };
}
