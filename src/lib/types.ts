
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
  // true = rate public nahi dikhana, "Ask for Price" lagega (price 0 store hota hai)
  priceOnRequest?: boolean;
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
  isNegotiable?: boolean;
  createdAt?: string;
  userId?: string;
  status: 'pending' | 'approved' | 'declined';
  listerPhone?: string;
  videoUrl?: string;
};

// This type is now different from the form values, as the form sends raw files
// while the server action will handle them and create string URLs.
export type UploadFormValues = {
  type: "sale" | "rent";
  propertyType: string;
  title: string;
  description: string;
  price: number;
  pricePerSqft?: number;
  priceInputMode: "total" | "perSqft";
  priceOnRequest: boolean;
  isNegotiable: boolean;
  address: string;
  bedrooms: number;
  bathrooms: number;
  area: number;
  length?: number;
  width?: number;
  areaInputMode: "sqft" | "dimensions";
  keyFeatures: string;
  images: File[];
  isHotDeal: boolean;
  videoUrl?: string;
};

export type UpdatePropertyPayload = {
  type: "sale" | "rent";
  propertyType: string;
  title: string;
  description: string;
  price: number;
  pricePerSqft?: number;
  priceInputMode: "total" | "perSqft";
  priceOnRequest: boolean;
  isNegotiable: boolean;
  address: string;
  bedrooms: number;
  bathrooms: number;
  area: number;
  length?: number;
  width?: number;
  areaInputMode: "sqft" | "dimensions";
  keyFeatures: string;
  images?: File[]; // Images are optional on update
  isHotDeal: boolean;
  videoUrl?: string;
};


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

export type GenerateImageCaptionInput = {
  photoDataUri: string;
  propertyType: string;
  keyFeatures: string;
};

export type NewLaunch = {
  id: string;
  title: string;
  projectType: string;
  status: string;
  description: string;
  location: string;
  amenities: string[];
  images: string[];
  brochureUrl?: string;
  reraNumber?: string;
  createdAt: string;
  userId: string;
};

    
export type NewsItem = {
  id: string;
  title: string;
  body: string;
  date: string; // ISO date string (news ki tareekh)
  imageUrl?: string;
  sourceUrl?: string;
  createdAt: string; // ISO string
  userId?: string;
};
