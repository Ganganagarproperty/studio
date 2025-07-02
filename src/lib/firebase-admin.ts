import * as admin from 'firebase-admin';

if (!admin.apps.length) {
    try {
        const projectId = process.env.FIREBASE_PROJECT_ID;
        const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
        const privateKey = process.env.FIREBASE_PRIVATE_KEY;
        const storageBucket = process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET;

        if (!projectId) {
            throw new Error('FIREBASE_PROJECT_ID is not set correctly in your .env file.');
        }
        if (!clientEmail) {
            throw new Error('FIREBASE_CLIENT_EMAIL is not set correctly in your .env file.');
        }
        if (!privateKey) {
            throw new Error('FIREBASE_PRIVATE_KEY is not set correctly in your .env file.');
        }
        if (!storageBucket) {
            throw new Error('NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET is not set correctly in your .env file.');
        }

        const serviceAccount = {
            projectId,
            clientEmail,
            privateKey: privateKey.replace(/\\n/g, '\n'),
        };

        const credential = admin.credential.cert(serviceAccount);

        admin.initializeApp({
            credential,
            storageBucket
        });

    } catch (error: any) {
        // This will now catch the specific error thrown above.
        throw new Error(
            'Failed to initialize Firebase Admin SDK. A specific error occurred: ' + error.message + ' ' +
            'Please double-check your .env file and ensure the server has been restarted.'
        );
    }
}

const adminDb = admin.firestore();
const adminStorageBucket = admin.storage().bucket();

export { adminDb, adminStorageBucket };
