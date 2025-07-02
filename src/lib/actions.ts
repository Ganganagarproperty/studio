'use server';

import { z } from 'zod';
import { generateImageCaption } from '@/ai/flows/generate-image-caption';
import { adminDb, adminStorageBucket } from './firebase-admin';
import { Buffer } from 'buffer';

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


const propertySchema = z.object({
    type: z.enum(["sale", "rent"]),
    propertyType: z.string().min(1, 'Property type is required'),
    title: z.string().min(5, 'Title is required'),
    description: z.string().min(10, 'Description is required'),
    price: z.coerce.number().min(0, 'Price is required'),
    address: z.string().min(5, 'Address is required'),
    bedrooms: z.coerce.number().min(0),
    bathrooms: z.coerce.number().min(0),
    area: z.coerce.number().min(1, 'Area is required'),
    keyFeatures: z.string().min(5, 'Key features are required'),
    isHotDeal: z.enum(['true', 'false']).transform(value => value === 'true'),
    userId: z.string().min(1, 'User ID is missing'),
    images: z.array(z.instanceof(File)).min(1, "At least one image is required.").max(3, "Maximum of 3 images allowed."),
});

export async function uploadPropertyAction(formData: FormData) {
  try {
    const rawData = {
        type: formData.get('type'),
        propertyType: formData.get('propertyType'),
        title: formData.get('title'),
        description: formData.get('description'),
        price: formData.get('price'),
        address: formData.get('address'),
        bedrooms: formData.get('bedrooms'),
        bathrooms: formData.get('bathrooms'),
        area: formData.get('area'),
        keyFeatures: formData.get('keyFeatures'),
        isHotDeal: formData.get('isHotDeal'),
        userId: formData.get('userId'),
        images: formData.getAll('images'),
    };

    const validatedFields = propertySchema.safeParse(rawData);

    if (!validatedFields.success) {
        console.error('Validation errors:', validatedFields.error.flatten().fieldErrors);
        return { error: 'Invalid data provided. Please check your form and try again.' };
    }
    
    const { images, userId, keyFeatures, ...propertyData } = validatedFields.data;

    const imageUrls = await Promise.all(
      images.map(async (image) => {
        const imageBuffer = Buffer.from(await image.arrayBuffer());
        const fileName = `properties/${userId}/${Date.now()}-${image.name}`;
        const file = adminStorageBucket.file(fileName);

        await file.save(imageBuffer, {
          metadata: { contentType: image.type },
        });
        
        await file.makePublic();
        return file.publicUrl();
      })
    );
    
    const featuresArray = keyFeatures.split(',').map(f => f.trim());
    
    const docData = {
        ...propertyData,
        userId,
        images: imageUrls,
        features: featuresArray,
        createdAt: new Date().toISOString(),
    };

    await adminDb.collection("properties").add(docData);

    return { success: true };

  } catch (error: any) {
    console.error("Error in uploadPropertyAction:", error);
    return {
      error: 'An error occurred on the server while uploading the property. Please try again later.',
    };
  }
}
