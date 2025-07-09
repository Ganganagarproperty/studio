
import { initializeApp, getApps, getApp, type ServiceAccount, cert, type App } from 'firebase-admin/app';
import { getFirestore, type Firestore } from 'firebase-admin/firestore';
import { getStorage, type Bucket } from 'firebase-admin/storage';

const ADMIN_APP_NAME = 'firebase-admin';

let adminApp: App | null = null;
let adminDb: Firestore | null = null;
let adminStorageBucket: Bucket | null = null;

try {
  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_PRIVATE_KEY;
  const storageBucketName = process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET;

  if (projectId && clientEmail && privateKey && storageBucketName) {
    const serviceAccount: ServiceAccount = {
      projectId,
      clientEmail,
      privateKey: privateKey.replace(/\\n/g, '\n'),
    };
    
    const existingApp = getApps().find(app => app.name === ADMIN_APP_NAME);
    if(existingApp) {
        adminApp = existingApp
    } else {
        adminApp = initializeApp({
            credential: cert(serviceAccount),
            storageBucket: storageBucketName,
        }, ADMIN_APP_NAME);
    }
    
    adminDb = getFirestore(adminApp);
    adminStorageBucket = getStorage(adminApp).bucket();
  } else {
    // This warning will show during local dev if .env is missing,
    // and on the server during build, which is expected.
    console.warn('Firebase Admin SDK environment variables are not fully set. Admin features will be disabled.');
  }
} catch (error) {
    console.error("Failed to initialize Firebase Admin SDK:", error);
    // Keep adminDb and adminStorageBucket as null
}

export { adminApp, adminDb, adminStorageBucket };
