'use server';

import { z } from 'zod';
import { generateImageCaption } from '@/ai/flows/generate-image-caption';
import { Buffer } from 'buffer';
import { adminDb, adminStorageBucket } from './firebase-admin';

const schema = z.object({
  propertyType: z.string(),
  keyFeatures: z.string(),
  image: z.instanceof(File),
});

function fileToDataURI(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
            if (typeof reader.result === 'string') {
                resolve(reader.result);
            } else {
                reject(new Error('Failed to read file as data URI'));
            }
        };
        reader.onerror = (error) => {
            reject(error);
        };
        // This is a browser API, but since the form submission originates from the client,
        // the File object is transferred and can be handled by the server action environment.
        // A more robust solution for server-side file reading might be needed if this were not a browser-initiated action.
        // For Next.js Server Actions, this is a common pattern.
        const blob = new Blob([file], { type: file.type });
        reader.readAsDataURL(blob);
    });
}

// A helper to convert a File object from FormData to a Base64 Data URI
async function fileToGenerativePart(file: File) {
    const buffer = Buffer.from(await file.arrayBuffer());
    return `data:${file.type};base64,${buffer.toString('base64')}`;
}


export async function generateCaptionAction(formData: FormData) {
  const validatedFields = schema.safeParse({
    propertyType: formData.get('propertyType'),
    keyFeatures: formData.get('keyFeatures'),
    image: formData.get('image'),
  });

  if (!validatedFields.success) {
    return {
      error: 'Invalid input.',
    };
  }
  
  const { propertyType, keyFeatures, image } = validatedFields.data;

  if (image.size === 0) {
    return { error: 'Please upload an image first.' };
  }

  try {
    const photoDataUri = await fileToGenerativePart(image);
    
    const result = await generateImageCaption({
      photoDataUri,
      propertyType,
      keyFeatures,
    });
    
    return { caption: result.caption };

  } catch (error) {
    console.error(error);
    return {
      error: 'Failed to generate caption. Please try again.',
    };
  }
}

export async function deletePropertyAction(propertyId: string, userId: string) {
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
