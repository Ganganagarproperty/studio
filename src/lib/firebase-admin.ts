import * as admin from 'firebase-admin';

// This configuration is more robust for development environments
// where Application Default Credentials (ADC) may not be available.
// It explicitly uses service account credentials from environment variables,
// which are loaded by Next.js from your .env file.

if (!admin.apps.length) {
    try {
        const serviceAccount = {
            projectId: process.env.FIREBASE_PROJECT_ID,
            clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
            // The private key needs newlines to be correctly parsed.
            privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
        };

        // This will throw a clear error if credentials are not valid or missing
        const credential = admin.credential.cert(serviceAccount);

        admin.initializeApp({
            credential,
            storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET
        });

    } catch (error: any) {
        console.error("Firebase admin initialization error:", error.message);
        // Throw a more user-friendly error to guide the user.
        throw new Error(
            'Failed to initialize Firebase Admin SDK. ' +
            'Please ensure FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, and FIREBASE_PRIVATE_KEY are set correctly in your .env file. ' +
            'You can get these from your Firebase project settings under Service Accounts.'
        );
    }
}

const adminDb = admin.firestore();
const adminStorageBucket = admin.storage().bucket();

export { adminDb, adminStorageBucket };
