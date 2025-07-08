'use server';

import { generateImageCaption, type GenerateImageCaptionInput } from '@/ai/flows/generate-image-caption';
import { adminDb, adminStorageBucket } from './firebase-admin';
import { getAuth } from 'firebase-admin/auth';
import { Timestamp } from 'firebase-admin/firestore';
import type { UploadFormValues } from './types';


const PREMIUM_USERS = ['+919414876196', '+918290776196'];
const PROPERTY_LIMIT = 3;


async function isPremiumUser(userId: string): Promise<boolean> {
  try {
    const userRecord = await getAuth().getUser(userId);
    const userPhone = userRecord.phoneNumber;
    return userPhone ? PREMIUM_USERS.includes(userPhone) : false;
  } catch (error) {
    console.error("Error checking for premium user:", error);
    return false;
  }
}

export async function checkUploadLimit(userId: string) {
    if (!adminDb) {
        return { error: 'Server configuration error.' };
    }
    try {
        if (await isPremiumUser(userId)) {
            return { hasReachedLimit: false };
        }

        const propertiesRef = adminDb.collection('properties');
        const q = propertiesRef.where('userId', '==', userId);
        const snapshot = await q.count().get();
        const count = snapshot.data().count;

        return { hasReachedLimit: count >= PROPERTY_LIMIT };
    } catch (error) {
        console.error('Error getting property count:', error);
        return { error: 'Failed to retrieve property count.' };
    }
}

export async function addPropertyAction(data: UploadFormValues, userId: string) {
  if (!adminDb || !adminStorageBucket) {
    return { error: 'Server configuration error. Firebase Admin not initialized.' };
  }

  try {
    const limitCheck = await checkUploadLimit(userId);

    if (limitCheck.error) {
      return { error: limitCheck.error };
    }
    if (limitCheck.hasReachedLimit) {
      return { error: 'You have reached your property upload limit of 3 listings.' };
    }

    const imageUrls = await Promise.all(
      data.images.map(async (dataUri) => {
        const buffer = Buffer.from(dataUri.split(',')[1], 'base64');
        const mimeType = dataUri.match(/data:(.*);base64/)?.[1] || 'image/jpeg';
        const fileExtension = mimeType.split('/')[1] || 'jpg';
        const fileName = `properties/${userId}/${Date.now()}.${fileExtension}`;
        
        const file = adminStorageBucket.file(fileName);
        await file.save(buffer, { contentType: mimeType });
        
        // Construct the public URL
        return `https://firebasestorage.googleapis.com/v0/b/${adminStorageBucket.name}/o/${encodeURIComponent(fileName)}?alt=media`;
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
    };

    const docRef = await adminDb.collection("properties").add(docData);

    return { success: 'Property submitted successfully!', propertyId: docRef.id };

  } catch (error: any) {
    console.error("Submission error:", error);
    return {
        error: `An Unexpected Error Occurred: ${error.message || "Please check the console and try again."}`,
    };
  }
}

export async function generateCaptionAction(input: GenerateImageCaptionInput) {
  // The input is already typed as GenerateImageCaptionInput, which comes from the Zod schema in the flow.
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
  if (!adminDb || !adminStorageBucket) {
    return { error: 'Server configuration error. Firebase Admin not initialized.' };
  }

  if (!propertyId || !userId) {
    return { error: 'Invalid input. Property ID and User ID are required.' };
  }

  try {
    const propertyRef = adminDb.collection('properties').doc(propertyId);
    const docSnap = await propertyRef.get();

    if (!docSnap.exists) {
      return { error: 'Property not found.' };
    }

    const propertyData = docSnap.data();
    if (propertyData?.userId !== userId) {
      return { error: 'Permission denied. You are not the owner of this property.' };
    }

    // Delete images from Firebase Storage
    const imageUrls = propertyData.images as string[] || [];
    const deletePromises = imageUrls.map(async (url) => {
      try {
        // Extract the file path from the URL
        const decodedUrl = decodeURIComponent(url);
        const pathStartIndex = decodedUrl.indexOf('/o/') + 3;
        const pathEndIndex = decodedUrl.indexOf('?alt=media');
        const filePath = decodedUrl.substring(pathStartIndex, pathEndIndex);

        if (filePath) {
          return adminStorageBucket.file(filePath).delete();
        }
      } catch (e) {
        console.error(`Failed to delete image ${url}:`, e);
        // Don't block property deletion if an image fails to delete
      }
    });

    await Promise.all(deletePromises);

    // Delete the Firestore document
    await propertyRef.delete();

    return { success: 'Property deleted successfully.' };

  } catch (error: any) {
    console.error('Error deleting property:', error);
    return { error: `Failed to delete property: ${error.message}` };
  }
}