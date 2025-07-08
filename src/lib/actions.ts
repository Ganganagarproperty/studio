'use server';

import { generateImageCaption, type GenerateImageCaptionInput } from '@/ai/flows/generate-image-caption';
import { adminDb, adminStorageBucket } from './firebase-admin';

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
