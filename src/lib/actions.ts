
'use server';

import { generateImageCaption, type GenerateImageCaptionInput } from '@/ai/flows/generate-image-caption';
import { db, auth, storageBucket } from './firebase-admin';
import { Timestamp } from 'firebase-admin/firestore';
import type { UploadFormValues, Notification, MapData, UpdatePropertyPayload } from './types';


const PREMIUM_USERS = ['+919414876196', '+918290776196'];
const PROPERTY_LIMIT = 3;


async function isPremiumUser(userId: string): Promise<boolean> {
  if (!auth) return false;
  try {
    const userRecord = await auth.getUser(userId);
    const userPhone = userRecord.phoneNumber;
    return userPhone ? PREMIUM_USERS.includes(userPhone) : false;
  } catch (error) {
    console.error("Error checking for premium user:", error);
    return false;
  }
}

export async function checkUserStatus(userId: string) {
    if (!db) {
        return { error: 'Server configuration error.' };
    }
    try {
        const premium = await isPremiumUser(userId);
        if (premium) {
            return { hasReachedLimit: false, isPremium: true };
        }

        const propertiesRef = db.collection('properties');
        const q = propertiesRef.where('userId', '==', userId);
        const snapshot = await q.count().get();
        const count = snapshot.data().count;

        return { hasReachedLimit: count >= PROPERTY_LIMIT, isPremium: false };
    } catch (error) {
        console.error('Error getting user status:', error);
        return { error: 'Failed to retrieve user status.' };
    }
}

export async function addPropertyAction(data: UploadFormValues, userId: string) {
  if (!db || !storageBucket) {
    return { error: 'Server configuration error. Firebase Admin not initialized.' };
  }

  try {
    const userIsPremium = await isPremiumUser(userId);
    if (!userIsPremium) {
      const limitCheck = await checkUserStatus(userId);
      if (limitCheck.error) {
        return { error: limitCheck.error };
      }
      if (limitCheck.hasReachedLimit) {
        return { error: 'You have reached your property upload limit of 3 listings.' };
      }
    }
    
    const imageUrls = await Promise.all(
      data.images.map(async (dataUri) => {
        const buffer = Buffer.from(dataUri.split(',')[1], 'base64');
        const mimeType = dataUri.match(/data:(.*);base64/)?.[1] || 'image/jpeg';
        const fileExtension = mimeType.split('/')[1] || 'jpg';
        const fileName = `properties/${userId}/${Date.now()}.${fileExtension}`;
        
        const file = storageBucket.file(fileName);
        await file.save(buffer, { contentType: mimeType, public: true });
        
        return file.publicUrl();
      })
    );
        
    const featuresArray = data.keyFeatures.split(',').map(f => f.trim());
    const { images, keyFeatures, ...propertyData } = data;
    
    const docData = {
        ...propertyData,
        userId: userId,
        images: imageUrls,
        features: featuresArray,
        createdAt: Timestamp.now(),
        isHotDeal: userIsPremium ? data.isHotDeal : false,
    };

    const docRef = await db.collection("properties").add(docData);

    return { success: 'Property submitted successfully!', propertyId: docRef.id };

  } catch (error: any) {
    console.error("Submission error:", error);
    return {
        error: `An Unexpected Error Occurred: ${error.message || "Please check the console and try again."}`,
    };
  }
}

export async function updatePropertyAction(propertyId: string, data: UpdatePropertyPayload, userId: string) {
  if (!db) {
    return { error: 'Server configuration error. Firebase Admin not initialized.' };
  }

  try {
    const propertyRef = db.collection('properties').doc(propertyId);
    const docSnap = await propertyRef.get();

    if (!docSnap.exists) {
      return { error: 'Property not found.' };
    }

    const currentData = docSnap.data();
    if (currentData?.userId !== userId) {
      return { error: 'Permission denied. You are not the owner of this property.' };
    }
    
    const featuresArray = data.keyFeatures.split(',').map(f => f.trim());
    
    const { keyFeatures, ...propertyData } = data;
    
    const docDataToUpdate = {
        ...propertyData,
        features: featuresArray,
        isHotDeal: await isPremiumUser(userId) ? data.isHotDeal : (currentData?.isHotDeal || false),
    };

    await propertyRef.update(docDataToUpdate);

    return { success: 'Property updated successfully!', propertyId: propertyRef.id };

  } catch (error: any) {
    console.error("Update property error:", error);
    return {
        error: `An Unexpected Error Occurred: ${error.message || "Please check the console and try again."}`,
    };
  }
}


export async function generateCaptionAction(input: GenerateImageCaptionInput) {
  if (!input.photoDataUri || !input.propertyType || !input.keyFeatures) {
    return {
      error: 'Invalid input. Missing required fields for AI generation.',
    };
  }

  try {
    const result = await generateImageCaption(input);
    return { caption: result.caption };

  } catch (error) {
    console.error('AI Caption Generation Error:', error);
    return {
      error: 'Failed to generate caption. Please try again later.',
    };
  }
}

export async function deletePropertyAction(propertyId: string, userId: string) {
  if (!db || !storageBucket) {
    return { error: 'Server configuration error. Firebase Admin not initialized.' };
  }

  if (!propertyId || !userId) {
    return { error: 'Invalid input. Property ID and User ID are required.' };
  }

  try {
    const propertyRef = db.collection('properties').doc(propertyId);
    const docSnap = await propertyRef.get();

    if (!docSnap.exists) {
      return { error: 'Property not found.' };
    }

    const propertyData = docSnap.data();
    if (propertyData?.userId !== userId) {
      return { error: 'Permission denied. You are not the owner of this property.' };
    }

    const imageUrls: string[] = propertyData?.images || [];
    const deletePromises = imageUrls.map(async (url) => {
      try {
        const publicUrlPrefix = `https://storage.googleapis.com/${storageBucket.name}/`;
        const firebaseUrlPrefix = `https://firebasestorage.googleapis.com/v0/b/${storageBucket.name}/o/`;

        let filePath = '';
        if (url.startsWith(publicUrlPrefix)) {
            filePath = url.substring(publicUrlPrefix.length);
        } else if (url.startsWith(firebaseUrlPrefix)) {
            const decodedUrl = decodeURIComponent(url);
            const pathStartIndex = decodedUrl.indexOf('/o/') + 3;
            const pathEndIndex = decodedUrl.indexOf('?alt=media');
            filePath = decodedUrl.substring(pathStartIndex, pathEndIndex);
        }

        if (filePath) {
          return storageBucket.file(filePath).delete();
        }
      } catch (e) {
        console.error(`Failed to delete image ${url}:`, e);
      }
    });

    await Promise.all(deletePromises);

    await propertyRef.delete();

    return { success: 'Property deleted successfully.' };

  } catch (error: any) {
    console.error('Error deleting property:', error);
    return { error: `Failed to delete property: ${error.message}` };
  }
}


export async function addNotificationAction(formData: FormData, userId: string) {
    if (!db || !storageBucket) {
        return { error: 'Server configuration error.' };
    }

    const userIsPremium = await isPremiumUser(userId);
    if (!userIsPremium) {
        return { error: 'Permission denied. You are not authorized to post notifications.' };
    }

    const type = formData.get('type') as 'text' | 'image' | 'video' | 'audio';
    const description = formData.get('description') as string | null;
    const file = formData.get('file') as File | null;
    const textContent = formData.get('textContent') as string | null;

    if (!type) {
        return { error: 'Notification type is required.' };
    }

    if (type !== 'text' && !file) {
        return { error: 'A file is required for this notification type.' };
    }
     if (type !== 'text' && !description) {
        return { error: 'A description is required for media notifications.' };
    }

    if (type === 'text' && !textContent) {
        return { error: 'Text content is required for a text notification.' };
    }
    
    let contentUrl = '';

    try {
        if (type !== 'text' && file) {
            const buffer = Buffer.from(await file.arrayBuffer());
            const fileName = `notifications/${userId}/${Date.now()}-${file.name}`;
            const storageFile = storageBucket.file(fileName);
            await storageFile.save(buffer, { contentType: file.type, public: true });
            contentUrl = storageFile.publicUrl();
        }
        
        const notificationData = {
            userId,
            type,
            content: type === 'text' ? textContent : contentUrl,
            description: type === 'text' ? textContent : description,
            createdAt: Timestamp.now(),
        };

        await db.collection("notifications").add(notificationData);

        return { success: 'Notification posted successfully!' };

    } catch (error: any) {
        console.error("Notification submission error:", error);
        return { error: `Failed to post notification: ${error.message}` };
    }
}

export async function getNotificationsAction() {
    if (!db) {
        return { error: 'Server configuration error.' };
    }
    try {
        const notificationsQuery = db.collection("notifications").orderBy('createdAt', 'desc');
        const querySnapshot = await notificationsQuery.get();
        const fetchedNotifications = querySnapshot.docs.map(doc => {
            const data = doc.data();
            
            let createdAt: string;
            if (data.createdAt && typeof (data.createdAt as Timestamp).toDate === 'function') {
                createdAt = (data.createdAt as Timestamp).toDate().toISOString();
            } else {
                createdAt = new Date(0).toISOString();
            }

            return { id: doc.id, ...data, createdAt } as Notification;
        });
        return { notifications: fetchedNotifications };
    } catch (error: any) {
        console.error("Error fetching notifications action:", error);
        return { error: `Failed to fetch notifications: ${error.message}` };
    }
}

export async function addMapAction(formData: FormData, userId: string) {
    if (!db || !storageBucket) {
        return { error: 'Server configuration error.' };
    }

    const userIsPremium = await isPremiumUser(userId);
    if (!userIsPremium) {
        return { error: 'Permission denied. You are not authorized to add maps.' };
    }

    const name = formData.get('name') as string;
    const file = formData.get('file') as File | null;

    if (!name || !file) {
        return { error: 'Map name and image file are required.' };
    }

    try {
        const buffer = Buffer.from(await file.arrayBuffer());
        const fileName = `maps/${Date.now()}-${file.name}`;
        const storageFile = storageBucket.file(fileName);
        await storageFile.save(buffer, { contentType: file.type, public: true });
        const imageUrl = storageFile.publicUrl();

        const mapData = {
            name,
            image: imageUrl,
            createdAt: Timestamp.now(),
        };

        const docRef = await db.collection("maps").add(mapData);
        
        const newMapDoc = await docRef.get();
        const newMapData = newMapDoc.data();
        if (!newMapData) {
            return { error: 'Failed to retrieve new map data.' };
        }
        
        let createdAt: string;
        if (newMapData.createdAt && typeof (newMapData.createdAt as Timestamp).toDate === 'function') {
            createdAt = (newMapData.createdAt as Timestamp).toDate().toISOString();
        } else {
            createdAt = new Date(0).toISOString();
        }


        return { success: 'Map added successfully!', newMap: {id: docRef.id, ...newMapData, createdAt} as MapData };

    } catch (error: any) {
        console.error("Map submission error:", error);
        return { error: `Failed to add map: ${error.message}` };
    }
}


export async function getMapsAction() {
    if (!db) {
        return { maps: [] };
    }
    try {
        const mapsQuery = db.collection("maps").orderBy('name', 'asc');
        const querySnapshot = await mapsQuery.get();
        const fetchedMaps = querySnapshot.docs.map(doc => {
            const data = doc.data();
            
            let createdAt: string;
            if (data.createdAt && typeof (data.createdAt as Timestamp).toDate === 'function') {
                createdAt = (data.createdAt as Timestamp).toDate().toISOString();
            } else {
                createdAt = new Date(0).toISOString();
            }

            return { id: doc.id, ...data, createdAt } as MapData;
        });
        return { maps: fetchedMaps };
    } catch (error: any) {
        console.error("Error fetching maps action:", error);
        return { maps: [], error: `Failed to fetch maps: ${error.message}` };
    }
}

export async function deleteNotificationAction(notificationId: string, userId: string) {
    if (!db || !storageBucket) {
      return { error: 'Server configuration error.' };
    }
  
    const userIsPremium = await isPremiumUser(userId);
    if (!userIsPremium) {
      return { error: 'Permission denied.' };
    }
  
    try {
      const notificationRef = db.collection('notifications').doc(notificationId);
      const docSnap = await notificationRef.get();
  
      if (!docSnap.exists) {
        return { error: 'Notification not found.' };
      }
  
      const notificationData = docSnap.data();
  
      if (notificationData?.type !== 'text' && notificationData?.content) {
        try {
            const publicUrlPrefix = `https://storage.googleapis.com/${storageBucket.name}/`;
            if (notificationData.content.startsWith(publicUrlPrefix)) {
                const filePath = notificationData.content.substring(publicUrlPrefix.length);
                if (filePath) {
                    await storageBucket.file(filePath).delete();
                }
            }
        } catch (e) {
          console.error(`Failed to delete media for notification ${notificationId}:`, e);
        }
      }
      
      await notificationRef.delete();
  
      return { success: 'Notification deleted successfully.' };
  
    } catch (error: any) {
      console.error('Error deleting notification:', error);
      return { error: `Failed to delete notification: ${error.message}` };
    }
}

export async function editNotificationAction(notificationId: string, newContent: string, userId: string) {
    if (!db) return { error: 'Server configuration error.' };
    
    if (!await isPremiumUser(userId)) return { error: 'Permission denied.' };
    
    if (!newContent.trim()) return { error: 'Content cannot be empty.' };
  
    try {
      const notificationRef = db.collection('notifications').doc(notificationId);
      const docSnap = await notificationRef.get();
  
      if (!docSnap.exists) {
        return { error: 'Notification not found.' };
      }
  
      const dataToUpdate: { description: string; content?: string } = {
        description: newContent
      };
      
      if (docSnap.data()?.type === 'text') {
        dataToUpdate.content = newContent;
      }
  
      await notificationRef.update(dataToUpdate);
      
      const updatedDoc = await notificationRef.get();
      const updatedData = updatedDoc.data();
       if (!updatedData) {
        return { error: 'Failed to retrieve updated notification.' };
      }
      
      let createdAt: string;
      if (updatedData.createdAt && typeof (updatedData.createdAt as Timestamp).toDate === 'function') {
        createdAt = (updatedData.createdAt as Timestamp).toDate().toISOString();
      } else {
        createdAt = new Date(0).toISOString();
      }

      const notification = { id: updatedDoc.id, ...updatedData, createdAt } as Notification;
  
      return { success: 'Notification updated successfully.', notification };
    } catch (error: any) {
      console.error('Error editing notification:', error);
      return { error: `Failed to update notification: ${error.message}` };
    }
}

export async function deleteMapAction(mapId: string, userId: string) {
    if (!db || !storageBucket) {
        return { error: 'Server configuration error.' };
    }

    const userIsPremium = await isPremiumUser(userId);
    if (!userIsPremium) {
        return { error: 'Permission denied.' };
    }

    try {
        const mapRef = db.collection('maps').doc(mapId);
        const docSnap = await mapRef.get();

        if (!docSnap.exists) {
            return { error: 'Map not found.' };
        }

        const mapData = docSnap.data();

        if (mapData?.image) {
            try {
                const publicUrlPrefix = `https://storage.googleapis.com/${storageBucket.name}/`;
                if (mapData.image.startsWith(publicUrlPrefix)) {
                    const filePath = mapData.image.substring(publicUrlPrefix.length);
                    if (filePath) {
                        await storageBucket.file(filePath).delete();
                    }
                }
            } catch (e) {
                console.error(`Failed to delete map image for ${mapId}:`, e);
            }
        }

        await mapRef.delete();

        return { success: 'Map deleted successfully.' };
    } catch (error: any) {
        console.error('Error deleting map:', error);
        return { error: `Failed to delete map: ${error.message}` };
    }
}

export async function updateMapAction(formData: FormData, userId: string) {
    if (!db || !storageBucket) {
        return { error: 'Server configuration error.' };
    }

    const userIsPremium = await isPremiumUser(userId);
    if (!userIsPremium) {
        return { error: 'Permission denied.' };
    }

    const mapId = formData.get('mapId') as string;
    const name = formData.get('name') as string;
    const file = formData.get('file') as File | null;

    if (!mapId || !name) {
        return { error: 'Map ID and name are required.' };
    }

    try {
        const mapRef = db.collection('maps').doc(mapId);
        const docSnap = await mapRef.get();

        if (!docSnap.exists) {
            return { error: 'Map not found.' };
        }

        const dataToUpdate: { name: string; image?: string } = { name };

        if (file) {
            const oldMapData = docSnap.data();
            if (oldMapData?.image) {
                try {
                    const publicUrlPrefix = `https://storage.googleapis.com/${storageBucket.name}/`;
                    if (oldMapData.image.startsWith(publicUrlPrefix)) {
                        const filePath = oldMapData.image.substring(publicUrlPrefix.length);
                        if (filePath) {
                            await storageBucket.file(filePath).delete();
                        }
                    }
                } catch (e) {
                    console.error(`Failed to delete old map image for ${mapId}:`, e);
                }
            }

            const buffer = Buffer.from(await file.arrayBuffer());
            const fileName = `maps/${Date.now()}-${file.name}`;
            const storageFile = storageBucket.file(fileName);
            await storageFile.save(buffer, { contentType: file.type, public: true });
            dataToUpdate.image = storageFile.publicUrl();
        }

        await mapRef.update(dataToUpdate);

        const updatedDoc = await mapRef.get();
        const updatedData = updatedDoc.data();
        if (!updatedData) {
            return { error: 'Failed to retrieve updated map data.' };
        }
        
        let createdAt: string;
        if (updatedData.createdAt && typeof (updatedData.createdAt as Timestamp).toDate === 'function') {
            createdAt = (updatedData.createdAt as Timestamp).toDate().toISOString();
        } else {
            createdAt = new Date(0).toISOString();
        }
        
        const updatedMap = { id: updatedDoc.id, ...updatedData, createdAt } as MapData;
        
        return { success: 'Map updated successfully!', map: updatedMap };

    } catch (error: any) {
        console.error("Map update error:", error);
        return { error: `Failed to update map: ${error.message}` };
    }
}
