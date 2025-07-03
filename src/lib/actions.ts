'use server';

import { z } from 'zod';
import { generateImageCaption } from '@/ai/flows/generate-image-caption';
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
