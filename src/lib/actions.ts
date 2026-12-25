
'use server';

import { db, auth, storageBucket } from './firebase-admin';
import type { Property, Notification, MapData, UpdatePropertyPayload, NewLaunch, NewsItem } from './types';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { DocumentData, QueryDocumentSnapshot } from 'firebase-admin/firestore';
import { sharedImageKeys } from './property-image';

const PREMIUM_USERS = ['+919414876196', '+918290776196'];
const FREE_LISTING_LIMIT = 3;

// --- PROPERTY ACTIONS ---

export async function getProperties(limit?: number, lastVisible?: string | null): Promise<{ properties: Property[], lastVisible: string | null, sharedImages: string[] }> {
  try {
    if (!db) throw new Error("Firestore not initialized.");
    
    // Fetch all properties and filter in code to include old ones without status field
    const snapshot = await db.collection('properties').orderBy('createdAt', 'desc').get();
    
    let allProperties = snapshot.docs.map(doc => {
        const data = doc.data();
        return {
            id: doc.id,
            ...data,
            createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : new Date(0).toISOString(),
            status: data.status || 'approved', // Default missing status to 'approved'
        } as Property;
    });

    let approvedProperties = allProperties.filter(p => p.status === 'approved');

    let newLastVisible: string | null = null;
    let paginatedProperties = approvedProperties;

    if (limit) {
        let startIndex = 0;
        if (lastVisible) {
            const lastIndex = approvedProperties.findIndex(p => p.id === lastVisible);
            if (lastIndex !== -1) {
                startIndex = lastIndex + 1;
            }
        }
        
        paginatedProperties = approvedProperties.slice(startIndex, startIndex + limit);
        
        if (approvedProperties.length > startIndex + limit) {
             newLastVisible = paginatedProperties[paginatedProperties.length - 1]?.id || null;
        }
    }


    // Card/logo photo ki pehchan saari listings par gin kar bhejo — client
    // ke paas sirf ek page (12) hota hai, waha ginne se card photo choot jati thi.
    return { properties: paginatedProperties, lastVisible: newLastVisible, sharedImages: [...sharedImageKeys(approvedProperties)] };
  } catch (error) {
    console.error("Error fetching properties from Firestore:", error);
    return { properties: [], lastVisible: null, sharedImages: [] };
  }
}


export async function getProperty(id: string): Promise<Property | null> {
    try {
        if (!db || !auth) throw new Error("Server not initialized.");
        const doc = await db.collection('properties').doc(id).get();
        if (!doc.exists) return null;

        const data = doc.data()!;
        let listerPhone: string | undefined;

        if (data.userId) {
            try {
                const userRecord = await auth.getUser(data.userId);
                listerPhone = userRecord.phoneNumber;
            } catch (e) {
                console.error(`Could not fetch user phone for userId ${data.userId}`, e);
            }
        }

        return {
            id: doc.id,
            ...data,
            createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : new Date().toISOString(),
            status: data.status || 'approved', // Default missing status to 'approved'
            listerPhone,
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
                const status = data.status || 'approved'; // Default missing status
                if (status === 'approved') {
                    propertiesMap.set(doc.id, {
                        id: doc.id,
                        ...data,
                        createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : new Date().toISOString(),
                        status,
                    } as Property);
                }
            }
        });
        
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
  priceOnRequest: booleanFromString.default(false),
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
  videoUrl: z.string().trim().max(500).optional().default('').refine(
    (v) => !v || /^https?:\/\/(www\.|m\.)?(youtube\.com|youtu\.be|instagram\.com)\//i.test(v),
    { message: 'Video link sirf YouTube ya Instagram ka hona chahiye.' }
  ),
}).superRefine((data, ctx) => {
  // Ask for Price ON ho to rate zaroori nahi; OFF ho to positive price chahiye
  if (!data.priceOnRequest && !(data.price > 0)) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['price'], message: 'Price daliye, ya "Ask for Price" wala option ON kijiye.' });
  }
});


export async function addPropertyAction(formData: FormData, userId: string) {
    if (!db || !storageBucket) return { error: "Server not initialized." };

    try {
        const rawData = Object.fromEntries(formData.entries());
        const validation = propertyUploadSchema.safeParse(rawData);

        if (!validation.success) {
             const formattedErrors = validation.error.format();
             console.error("Zod validation failed:", formattedErrors);
             return { error: `Invalid data provided. First error: ${validation.error.issues[0].message}` };
        }
        
        // Ask for Price: koi public rate store nahi hota
        if (validation.data.priceOnRequest) {
            validation.data.price = 0;
            validation.data.pricePerSqft = null;
        }

        const userRecord = await auth.getUser(userId);
        const userPhone = userRecord.phoneNumber;
        const isPremium = userPhone ? PREMIUM_USERS.includes(userPhone) : false;

        if (!isPremium) {
            const userProperties = await db.collection('properties').where('userId', '==', userId).get();
            if (userProperties.size >= FREE_LISTING_LIMIT) {
                return { error: 'You have reached your listing limit. Please contact support to upgrade.' };
            }
        }
        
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

        const propertyData = {
            ...validation.data,
            images: imageUrls,
            features: validation.data.keyFeatures.split(',').map(f => f.trim()).filter(Boolean),
            userId,
            createdAt: new Date(),
            status: isPremium ? 'approved' : ('pending' as const),
        };
        const { keyFeatures, ...finalPropertyData } = propertyData;

        const docRef = await db.collection('properties').add(finalPropertyData);

        revalidatePath('/my-properties');
        if (isPremium) {
            revalidatePath('/listings');
            revalidatePath('/');
        }
        
        return { 
            success: isPremium ? 'Property listed successfully!' : 'Property submitted for review!', 
            propertyId: docRef.id,
            isPremium
        };
    } catch (error: any) {
        console.error("Error in addPropertyAction:", error);
        return { error: error.message || 'Failed to submit property.' };
    }
}

export async function updatePropertyAction(propertyId: string, formData: FormData, userId: string) {
    if (!db || !storageBucket) return { error: "Server not initialized." };
    try {
        const rawData = Object.fromEntries(formData.entries());
        const validation = propertyUploadSchema.safeParse(rawData);
        
        if (!validation.success) {
            const formattedErrors = validation.error.format();
            console.error("Zod validation failed:", formattedErrors);
            return { error: `Invalid data provided. First error: ${validation.error.issues[0].message}` };
        }
        
        if (validation.data.priceOnRequest) {
            validation.data.price = 0;
            validation.data.pricePerSqft = null;
        }

        const docRef = db.collection('properties').doc(propertyId);
        const docSnap = await docRef.get();
        if (!docSnap.exists || docSnap.data()?.userId !== userId) {
            return { error: "Property not found or permission denied." };
        }
        
        const user = await auth.getUser(userId);
        const isPremium = user.phoneNumber ? PREMIUM_USERS.includes(user.phoneNumber) : false;

        const updateData: { [key: string]: any } = {
            ...validation.data,
            features: validation.data.keyFeatures.split(',').map(f => f.trim()).filter(Boolean),
            status: 'pending', // Reset status to pending on any edit
        };
        delete updateData.keyFeatures;
        
        const imageFiles = Array.from(formData.entries())
            .filter(([key]) => key.startsWith('image_'))
            .map(([, value]) => value as File);
        
        // If new images are uploaded (only possible for premium), handle upload and deletion of old ones.
        if (isPremium && imageFiles.length > 0) {
            const oldImageUrls: string[] = docSnap.data()?.images || [];
            
            // Upload new images
            const newImageUrls: string[] = [];
            for (const [index, fileData] of imageFiles.entries()) {
                const buffer = Buffer.from(await fileData.arrayBuffer());
                const filePath = `properties/${userId}/${Date.now()}-edit-${index}-${fileData.name}`;
                const file = storageBucket.file(filePath);
                await file.save(buffer, { metadata: { contentType: fileData.type } });
                const [url] = await file.getSignedUrl({ action: 'read', expires: '03-09-2491' });
                newImageUrls.push(url);
            }
            updateData.images = newImageUrls;
            
            // Delete old images from storage
            for (const imageUrl of oldImageUrls) {
                try {
                    const url = new URL(imageUrl);
                    const pathName = decodeURIComponent(url.pathname.substring(url.pathname.indexOf('/o/') + 3));
                    await storageBucket.file(pathName).delete();
                } catch (storageError: any) {
                    if (storageError.code !== 404) {
                       console.error(`Failed to delete old image ${imageUrl} from storage:`, storageError);
                    }
                }
            }
        }

        await docRef.update(updateData);

        revalidatePath(`/property/${propertyId}`);
        revalidatePath('/my-properties');
        revalidatePath('/admin/approval');

        return { success: 'Property updated and submitted for re-approval!', propertyId };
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
            // Allow premium users to delete any property
            const user = await auth.getUser(userId);
            const isPremium = user.phoneNumber ? PREMIUM_USERS.includes(user.phoneNumber) : false;
            if (!isPremium) {
                return { error: "Property not found or permission denied." };
            }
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
        revalidatePath('/admin/approval');
        return { success: 'Property deleted successfully.' };
    } catch (error: any) {
        console.error(`Error deleting property ${propertyId}:`, error);
        return { error: error.message || "Failed to delete property." };
    }
}

export async function getMyProperties(userId: string): Promise<Property[]> {
    try {
        if (!db) throw new Error("Firestore not initialized.");
        const snapshot = await db.collection('properties').where('userId', '==', userId).get();
        if (snapshot.empty) return [];

        const properties = snapshot.docs.map(doc => {
            const data = doc.data();
            return {
                id: doc.id,
                ...data,
                createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : new Date().toISOString(),
                status: data.status || 'approved', // Default missing status to 'approved'
            } as Property;
        });

        properties.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
        
        return properties;
    } catch (error) {
        console.error(`Error fetching properties for user ${userId}:`, error);
        return [];
    }
}

export async function getPendingProperties(): Promise<Property[]> {
    if (!db) return [];
    try {
        const snapshot = await db.collection('properties').where('status', '==', 'pending').get();
        if (snapshot.empty) return [];

        return snapshot.docs.map(doc => {
            const data = doc.data();
            return {
                id: doc.id,
                ...data,
                createdAt: data.createdAt.toDate().toISOString(),
            } as Property;
        });
    } catch (error) {
        console.error("Error fetching pending properties:", error);
        return [];
    }
}

export async function updatePropertyStatusAction(propertyId: string, status: 'approved' | 'declined', userId: string) {
    if (!db || !auth) return { error: "Server not initialized." };
    try {
        const user = await auth.getUser(userId);
        const isPremium = user.phoneNumber ? PREMIUM_USERS.includes(user.phoneNumber) : false;

        if (!isPremium) {
            return { error: "You do not have permission to perform this action." };
        }

        const docRef = db.collection('properties').doc(propertyId);
        await docRef.update({ status });

        revalidatePath('/admin/approval');
        revalidatePath('/listings');
        revalidatePath(`/property/${propertyId}`);
        revalidatePath('/');

        return { success: `Property has been ${status}.` };
    } catch (error: any) {
        console.error(`Error updating property ${propertyId} status:`, error);
        return { error: error.message || 'Failed to update property status.' };
    }
}


// --- NOTIFICATION ACTIONS ---

// --- Property News ek hi jagah ---
// Site ka asal "Property News" purana notifications system hai (/notifications).
// Beech me kuch din ke liye alag 'news' collection (Hot News) bana tha; usme dali
// gayi khabrein bhi yahi Property News me dikhti hain, taaki do jagah na bane.
function newsItemToNotification(item: NewsItem): Notification {
    const text = [item.title, item.body, item.sourceUrl ? `Source: ${item.sourceUrl}` : '']
        .filter(Boolean).join('\n\n');
    return {
        id: item.id,
        type: item.imageUrl ? 'image' : 'text',
        content: item.imageUrl || text,
        description: text,
        createdAt: item.date || item.createdAt,
        userId: item.userId || '',
    } as Notification;
}

async function getLegacyNewsAsNotifications(): Promise<Notification[]> {
    if (!db) return [];
    try {
        // orderBy('date') nahi: date field na ho/type alag ho to Firestore
        // doc chhod deta hai aur khabar gayab ho jati thi. Sort code me karo.
        const snapshot = await db.collection('news').get();
        return snapshot.docs
            .map(doc => newsItemToNotification(newsFromDoc(doc as QueryDocumentSnapshot)))
            .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    } catch (error) {
        console.error('Error fetching legacy news:', error);
        return [];
    }
}


// Firestore doc ko saaf Notification banao. Admin-news khabron me date/
// updatedAt Timestamp hote hain — ...data spread karne se wo Timestamp
// object server se client component ko jaata tha aur /notifications page
// "Application error" par crash ho jata tha. Sirf plain fields bhejo.
function notificationFromDoc(doc: QueryDocumentSnapshot): Notification {
    const data = doc.data();
    const toIso = (v: any) => v?.toDate ? v.toDate().toISOString() : new Date(v || Date.now()).toISOString();
    return {
        id: doc.id,
        type: data.type || 'text',
        content: data.content || '',
        description: data.description || '',
        createdAt: toIso(data.createdAt),
        userId: data.userId || '',
    };
}

function mergeNotifications(notifications: Notification[], legacy: Notification[]): Notification[] {
    const seen = new Set(notifications.map(n => n.id));
    return [...notifications, ...legacy.filter(n => !seen.has(n.id))]
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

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
            
        const notifications = snapshot.docs.map(doc => notificationFromDoc(doc as QueryDocumentSnapshot));
        const legacy = (await getLegacyNewsAsNotifications())
            .filter(n => new Date(n.createdAt) >= twoDaysAgo);
        return mergeNotifications(notifications, legacy);
    } catch (error) {
        console.error("Error fetching recent notifications:", error);
        return [];
    }
}

export async function getNotifications(): Promise<Notification[]> {
    try {
        if (!db) throw new Error("Firestore not initialized.");
        const snapshot = await db.collection('notifications').orderBy('createdAt', 'desc').get();
        const notifications = snapshot.docs.map(doc => notificationFromDoc(doc as QueryDocumentSnapshot));
        return mergeNotifications(notifications, await getLegacyNewsAsNotifications());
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
            notification: notificationFromDoc(updatedDoc as QueryDocumentSnapshot)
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

// --- NEW LAUNCH ACTIONS ---
// Removed project (Deepak, 25 Dec 2026): H G Eaton Plaza must not show on site.
const REMOVED_NEW_LAUNCH_IDS = ['dSTUqKBE4IA8boaGjqGF'];
function isRemovedNewLaunch(id: string, title?: unknown): boolean {
    if (REMOVED_NEW_LAUNCH_IDS.includes(id)) return true;
    const t = String(title || '').toUpperCase();
    return t.includes('EATON') || t.includes('ELTON');
}

export async function getNewLaunches(): Promise<NewLaunch[]> {
    if (!db) return [];
    try {
        const snapshot = await db.collection('new_launches').orderBy('createdAt', 'desc').get();
        if (snapshot.empty) return [];
        return snapshot.docs
            .filter(doc => !isRemovedNewLaunch(doc.id, doc.data().title))
            .map(doc => {
                const data = doc.data();
                return {
                    id: doc.id,
                    ...data,
                    createdAt: data.createdAt.toDate().toISOString(),
                } as NewLaunch;
            });
    } catch (error) {
        console.error("Error fetching new launches:", error);
        return [];
    }
}

export async function getNewLaunch(id: string): Promise<NewLaunch | null> {
    if (!db) return null;
    if (isRemovedNewLaunch(id)) return null;
    try {
        const doc = await db.collection('new_launches').doc(id).get();
        if (!doc.exists) return null;

        const data = doc.data()!;
        if (isRemovedNewLaunch(doc.id, data.title)) return null;
        return {
            id: doc.id,
            ...data,
            createdAt: data.createdAt.toDate().toISOString(),
        } as NewLaunch;
    } catch (error) {
        console.error(`Error fetching new launch ${id}:`, error);
        return null;
    }
}


export async function addNewLaunchAction(formData: FormData, userId: string) {
    if (!db || !storageBucket) return { error: "Server not initialized." };

    try {
        const user = await auth.getUser(userId);
        const isPremium = user.phoneNumber ? PREMIUM_USERS.includes(user.phoneNumber) : false;
        if (!isPremium) {
            return { error: "You do not have permission to perform this action." };
        }

        const rawData = Object.fromEntries(formData.entries());
        // Basic validation for required fields
        if (!rawData.title || !rawData.projectType || !rawData.status || !rawData.description || !rawData.location || !rawData.amenities) {
            return { error: 'Please fill out all required fields.' };
        }

        const imageUrls: string[] = [];
        const imageFiles = Array.from(formData.entries())
            .filter(([key]) => key.startsWith('image_'))
            .map(([, value]) => value as File);

        if (imageFiles.length === 0) {
            return { error: 'Please upload at least one image.' };
        }

        for (const [index, fileData] of imageFiles.entries()) {
            const buffer = Buffer.from(await fileData.arrayBuffer());
            const filePath = `new_launches/${userId}/${Date.now()}-${index}-${fileData.name}`;
            
            const file = storageBucket.file(filePath);
            await file.save(buffer, {
                metadata: { contentType: fileData.type },
            });
            const [url] = await file.getSignedUrl({ action: 'read', expires: '03-09-2491' });
            imageUrls.push(url);
        }
        
        let brochureUrl: string | undefined = undefined;
        const brochureFile = formData.get('brochure') as File | null;
        if (brochureFile && brochureFile.size > 0) {
            const buffer = Buffer.from(await brochureFile.arrayBuffer());
            const filePath = `new_launches/${userId}/${Date.now()}-brochure-${brochureFile.name}`;
            const file = storageBucket.file(filePath);
            await file.save(buffer, { metadata: { contentType: brochureFile.type } });
            [brochureUrl] = await file.getSignedUrl({ action: 'read', expires: '03-09-2491' });
        }


        const newLaunchData: any = {
            title: rawData.title as string,
            projectType: rawData.projectType as NewLaunch['projectType'],
            status: rawData.status as NewLaunch['status'],
            description: rawData.description as string,
            location: rawData.location as string,
            amenities: (rawData.amenities as string).split(',').map(a => a.trim()).filter(Boolean),
            images: imageUrls,
            createdAt: new Date(),
            userId,
        };
        
        if (brochureUrl) {
            newLaunchData.brochureUrl = brochureUrl;
        }
        if (rawData.reraNumber) {
            newLaunchData.reraNumber = rawData.reraNumber as string;
        }


        const docRef = await db.collection('new_launches').add(newLaunchData);

        revalidatePath('/'); // Revalidate home page for new launches section
        revalidatePath('/new-launch');
        revalidatePath('/listings');

        return { success: 'New Launch added successfully!', launchId: docRef.id };
    } catch (error: any) {
        console.error("Error in addNewLaunchAction:", error);
        return { error: error.message || 'Failed to submit new launch.' };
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

    
// --- NEWS ACTIONS ---

async function isPremiumUser(userId: string): Promise<boolean> {
    if (!auth || !userId) return false;
    try {
        const user = await auth.getUser(userId);
        return user.phoneNumber ? PREMIUM_USERS.includes(user.phoneNumber) : false;
    } catch {
        return false;
    }
}

function newsFromDoc(doc: QueryDocumentSnapshot): NewsItem {
    const data = doc.data();
    const toIso = (v: any) => {
        if (!v) return new Date().toISOString();
        if (typeof v.toDate === 'function') return v.toDate().toISOString();
        return new Date(v).toISOString();
    };
    return {
        id: doc.id,
        title: data.title || '',
        body: data.body || '',
        date: toIso(data.date || data.createdAt),
        imageUrl: data.imageUrl || undefined,
        sourceUrl: data.sourceUrl || undefined,
        createdAt: toIso(data.createdAt),
        userId: data.userId,
    };
}

export async function getNews(limitCount?: number): Promise<NewsItem[]> {
    try {
        if (!db) return [];
        const snapshot = await db.collection('news').get();
        const legacy = snapshot.docs.map(newsFromDoc);
        // Admin form se dali gayi nayi khabrein purane Property News
        // (notifications) me jaati hain, unpar 'admin-news' ka nishan hota hai.
        const tagged = await db.collection('notifications')
            .where('source', '==', 'admin-news').get();
        const fromNotifications: NewsItem[] = tagged.docs.map(doc => {
            const data = doc.data();
            const toIso = (v: any) => v?.toDate ? v.toDate().toISOString() : new Date(v).toISOString();
            return {
                id: doc.id,
                title: data.title || '',
                body: data.body || '',
                date: toIso(data.date || data.createdAt),
                imageUrl: data.imageUrl || undefined,
                sourceUrl: data.sourceUrl || undefined,
                createdAt: toIso(data.createdAt),
                userId: data.userId,
            };
        });
        const all = [...legacy, ...fromNotifications]
            .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        return limitCount ? all.slice(0, limitCount) : all;
    } catch (error) {
        console.error("Error fetching news:", error);
        return [];
    }
}

export async function getNewsItem(id: string): Promise<NewsItem | null> {
    try {
        if (!db) return null;
        const doc = await db.collection('news').doc(id).get();
        if (doc.exists) return newsFromDoc(doc as QueryDocumentSnapshot);
        // Nayi khabrein Property News (notifications) me hoti hain.
        const notif = await db.collection('notifications').doc(id).get();
        if (!notif.exists) return null;
        const data = notif.data()!;
        if (data.source !== 'admin-news') return null;
        const toIso = (v: any) => v?.toDate ? v.toDate().toISOString() : new Date(v).toISOString();
        return {
            id: notif.id,
            title: data.title || '',
            body: data.body || '',
            date: toIso(data.date || data.createdAt),
            imageUrl: data.imageUrl || undefined,
            sourceUrl: data.sourceUrl || undefined,
            createdAt: toIso(data.createdAt),
            userId: data.userId,
        };
    } catch (error) {
        console.error("Error fetching news item:", error);
        return null;
    }
}

const newsSchema = z.object({
    title: z.string().trim().min(5, 'Title kam se kam 5 akshar ka ho.').max(200),
    body: z.string().trim().min(20, 'News ki detail kam se kam 20 akshar ki ho.').max(10000),
    date: z.string().trim().min(1, 'Date zaroor dalein.'),
    imageUrl: z.string().trim().url('Image link sahi URL ho.').optional().or(z.literal('')),
    sourceUrl: z.string().trim().url('Source link sahi URL ho.').optional().or(z.literal('')),
});

function parseNewsForm(formData: FormData) {
    return newsSchema.safeParse({
        title: formData.get('title') || '',
        body: formData.get('body') || '',
        date: formData.get('date') || '',
        imageUrl: formData.get('imageUrl') || '',
        sourceUrl: formData.get('sourceUrl') || '',
    });
}

export async function addNewsAction(formData: FormData, userId: string) {
    if (!db) return { error: "Server not initialized." };
    if (!(await isPremiumUser(userId))) {
        return { error: "Sirf admin hi news daal sakta hai." };
    }
    const parsed = parseNewsForm(formData);
    if (!parsed.success) return { error: parsed.error.issues[0]?.message || 'Form sahi bharein.' };
    try {
        const { title, body, date, imageUrl, sourceUrl } = parsed.data;
        // News purane Property News (notifications) me hi jaati hai.
        const text = [title, body, sourceUrl ? `Source: ${sourceUrl}` : '']
            .filter(Boolean).join('\n\n');
        await db.collection('notifications').add({
            type: imageUrl ? 'image' : 'text',
            content: imageUrl || text,
            description: text,
            source: 'admin-news',
            title,
            body,
            date: new Date(date),
            imageUrl: imageUrl || '',
            sourceUrl: sourceUrl || '',
            userId,
            createdAt: new Date(date),
        });
        revalidatePath('/');
        revalidatePath('/notifications');
        revalidatePath('/admin/news');
        return { success: 'News Property News me live ho gayi!' };
    } catch (error: any) {
        console.error("Error adding news:", error);
        return { error: error.message || 'News dalne me dikkat aayi.' };
    }
}

export async function updateNewsAction(newsId: string, formData: FormData, userId: string) {
    if (!db) return { error: "Server not initialized." };
    if (!(await isPremiumUser(userId))) {
        return { error: "Sirf admin hi news badal sakta hai." };
    }
    const parsed = parseNewsForm(formData);
    if (!parsed.success) return { error: parsed.error.issues[0]?.message || 'Form sahi bharein.' };
    try {
        const { title, body, date, imageUrl, sourceUrl } = parsed.data;
        const text = [title, body, sourceUrl ? `Source: ${sourceUrl}` : '']
            .filter(Boolean).join('\n\n');
        const legacyRef = db.collection('news').doc(newsId);
        if ((await legacyRef.get()).exists) {
            await legacyRef.update({
                title, body, date: new Date(date),
                imageUrl: imageUrl || '', sourceUrl: sourceUrl || '',
                updatedAt: new Date(),
            });
        } else {
            await db.collection('notifications').doc(newsId).update({
                type: imageUrl ? 'image' : 'text',
                content: imageUrl || text,
                description: text,
                title, body, date: new Date(date),
                imageUrl: imageUrl || '', sourceUrl: sourceUrl || '',
                createdAt: new Date(date),
                updatedAt: new Date(),
            });
        }
        revalidatePath('/');
        revalidatePath('/notifications');
        revalidatePath(`/news/${newsId}`);
        revalidatePath('/admin/news');
        return { success: 'News update ho gayi!' };
    } catch (error: any) {
        console.error("Error updating news:", error);
        return { error: error.message || 'News update me dikkat aayi.' };
    }
}

export async function deleteNewsAction(newsId: string, userId: string) {
    if (!db) return { error: "Server not initialized." };
    if (!(await isPremiumUser(userId))) {
        return { error: "Sirf admin hi news hata sakta hai." };
    }
    try {
        await db.collection('news').doc(newsId).delete().catch(() => {});
        await db.collection('notifications').doc(newsId).delete().catch(() => {});
        revalidatePath('/');
        revalidatePath('/notifications');
        revalidatePath('/admin/news');
        return { success: 'News hata di gayi.' };
    } catch (error: any) {
        console.error("Error deleting news:", error);
        return { error: error.message || 'News hatane me dikkat aayi.' };
    }
}
