
import type { z } from "zod";

export type Property = {
  id: string;
  title: string;
  type: 'sale' | 'rent';
  propertyType: string;
  description: string;
  price: number;
  pricePerSqft?: number;
  priceInputMode?: 'total' | 'perSqft';
  address: string;
  bedrooms: number;
  bathrooms: number;
  area: number;
  length?: number;
  width?: number;
  areaInputMode?: 'sqft' | 'dimensions';
  images: string[];
  features: string[];
  isHotDeal?: boolean;
  createdAt?: string;
};


// This can't be in the component file if we want to use it in a server action
const uploadFormSchema = z.object({
  type: z.enum(["sale", "rent"]),
  propertyType: z.string().min(1),
  title: z.string().min(5),
  description: z.string().min(10).max(1000),
  price: z.coerce.number().min(0, { message: "Price must be a positive number." }),
  pricePerSqft: z.coerce.number().optional(),
  priceInputMode: z.enum(['total', 'perSqft']).default('total'),
  address: z.string().min(5),
  bedrooms: z.coerce.number().min(0).max(10),
  bathrooms: z.coerce.number().min(0).max(10),
  area: z.coerce.number().min(1, { message: "Area must be a positive number." }),
  length: z.coerce.number().optional(),
  width: z.coerce.number().optional(),
  areaInputMode: z.enum(['sqft', 'dimensions']).default('sqft'),
  keyFeatures: z.string().min(1, { message: "Please list at least one key feature." }),
  // In the action, we'll receive data URIs (strings), not File objects
  images: z.array(z.string()).min(1).max(3),
  isHotDeal: z.boolean().default(false),
});

export type UploadFormValues = z.infer<typeof uploadFormSchema>;

// Create a separate type for update, as images are not re-uploaded/required.
export const updatePropertyFormSchema = uploadFormSchema.omit({ images: true });
export type UpdatePropertyPayload = z.infer<typeof updatePropertyFormSchema>;


export type Notification = {
  id: string;
  type: 'text' | 'image' | 'video' | 'audio';
  content: string; // URL for media, text content for 'text' type
  description?: string;
  createdAt: string; // ISO string
  userId: string;
};

export type MapData = {
  id: string;
  name: string;
  image: string;
  createdAt?: string;
};

export const GenerateImageCaptionInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of the property, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  propertyType: z.string().describe('The type of property (e.g., house, apartment, commercial).'),
  keyFeatures: z.string().describe('A comma-separated list of key features of the property.'),
});
export type GenerateImageCaptionInput = z.infer<typeof GenerateImageCaptionInputSchema>;
