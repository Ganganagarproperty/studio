
'use server';

/**
 * @fileOverview AI agent that generates captions for property images.
 * 
 * - generateImageCaption - A function that generates captions for property images.
 * - GenerateImageCaptionOutput - The return type for the generateImageCaption function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import { GenerateImageCaptionInputSchema, type GenerateImageCaptionInput } from '@/lib/types';

const GenerateImageCaptionOutputSchema = z.object({
  caption: z.string().describe('An attractive caption for the property image.'),
});
export type GenerateImageCaptionOutput = z.infer<typeof GenerateImageCaptionOutputSchema>;

export async function generateImageCaption(input: GenerateImageCaptionInput): Promise<GenerateImageCaptionOutput> {
  return generateImageCaptionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateImageCaptionPrompt',
  input: {schema: GenerateImageCaptionInputSchema},
  output: {schema: GenerateImageCaptionOutputSchema},
  prompt: `You are an expert real estate copywriter specializing in crafting compelling captions for property images.

  Based on the property type and key features, create an attractive and engaging caption for the image.

  Property Type: {{{propertyType}}}
  Key Features: {{{keyFeatures}}}
  Image: {{media url=photoDataUri}}
  `,
});

const generateImageCaptionFlow = ai.defineFlow(
  {
    name: 'generateImageCaptionFlow',
    inputSchema: GenerateImageCaptionInputSchema,
    outputSchema: GenerateImageCaptionOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
