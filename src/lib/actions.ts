
'use server';

// All external service calls are disabled to isolate server errors.
// Functions return mock data.

// import { generateImageCaption } from '@/ai/flows/generate-image-caption';
// import { db, auth, storageBucket } from './firebase-admin';
import type { UploadFormValues, Notification, MapData, UpdatePropertyPayload, GenerateImageCaptionInput } from './types';

export async function checkUserStatus(userId: string) {
    console.log("checkUserStatus called in local mode.");
    return { hasReachedLimit: false, isPremium: true };
}

export async function addPropertyAction(data: UploadFormValues, userId: string) {
    console.log("addPropertyAction called in local mode with data:", data.title);
    return { success: 'Property submitted successfully! (Local Mode)', propertyId: `local-${Date.now()}` };
}

export async function updatePropertyAction(propertyId: string, data: UpdatePropertyPayload, userId: string) {
    console.log(`updatePropertyAction called in local mode for property ${propertyId} with data:`, data.title);
    return { success: 'Property updated successfully! (Local Mode)', propertyId: propertyId };
}

export async function generateCaptionAction(input: GenerateImageCaptionInput) {
  console.log('AI Caption Generation is in mock mode.');
  if (!input.photoDataUri || !input.propertyType || !input.keyFeatures) {
    return { error: 'Invalid input for mock AI generation.' };
  }
  return { caption: `This is a fantastic mock description for a ${input.propertyType} with features like: ${input.keyFeatures}. A truly great opportunity!` };
}

export async function deletePropertyAction(propertyId: string, userId: string) {
  console.log(`deletePropertyAction called in local mode for property ${propertyId}`);
  return { error: 'Deletion is disabled in local data mode.' };
}

export async function addNotificationAction(formData: FormData, userId: string) {
    console.log("addNotificationAction called in local mode.");
    return { error: "Adding notifications is disabled in local data mode." };
}

export async function getNotificationsAction() {
    console.log("getNotificationsAction called in local mode.");
    return { notifications: [] };
}

export async function addMapAction(formData: FormData, userId: string) {
    console.log("addMapAction called in local mode.");
    return { error: "Adding maps is disabled in local data mode." };
}

export async function getMapsAction() {
    console.log("getMapsAction called in local mode.");
    return { maps: [] };
}

export async function deleteNotificationAction(notificationId: string, userId: string) {
    console.log(`deleteNotificationAction called for ${notificationId} in local mode.`);
    return { error: "Deleting notifications is disabled in local data mode." };
}

export async function editNotificationAction(notificationId: string, newContent: string, userId: string) {
    console.log(`editNotificationAction called for ${notificationId} in local mode.`);
    return { error: "Editing notifications is disabled in local data mode." };
}

export async function deleteMapAction(mapId: string, userId: string) {
    console.log(`deleteMapAction called for ${mapId} in local mode.`);
    return { error: "Deleting maps is disabled in local data mode." };
}

export async function updateMapAction(formData: FormData, userId: string) {
    console.log("updateMapAction called in local mode.");
    return { error: "Updating maps is disabled in local data mode." };
}
