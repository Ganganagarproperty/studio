import * as admin from 'firebase-admin';

// This configuration will use Application Default Credentials (ADC).
// On Firebase App Hosting, the service account is automatically available.
// For local development, you would need to set up credentials, e.g.,
// by running `gcloud auth application-default login`
// or by setting the GOOGLE_APPLICATION_CREDENTIALS environment variable 
// to point to your service account JSON key file.

if (!admin.apps.length) {
    admin.initializeApp({
        storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET
    });
}

const adminDb = admin.firestore();
const adminStorageBucket = admin.storage().bucket();

export { adminDb, adminStorageBucket };
