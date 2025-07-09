
import { initializeApp, getApps, cert, type App, type ServiceAccount } from 'firebase-admin/app';
import { getFirestore, type Firestore } from 'firebase-admin/firestore';
import { getStorage, type Bucket } from 'firebase-admin/storage';

const ADMIN_APP_NAME = 'firebase-admin-ganganagar-property'; // Use a unique name to avoid conflicts

function initializeAdmin(): App | null {
    // Check if the app is already initialized
    const existingApp = getApps().find(app => app.name === ADMIN_APP_NAME);
    if (existingApp) {
        return existingApp;
    }

    const projectId = process.env.FIREBASE_PROJECT_ID;
    const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
    const privateKey = process.env.FIREBASE_PRIVATE_KEY;
    const storageBucketName = process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET;

    if (projectId && clientEmail && privateKey && storageBucketName) {
        try {
            const serviceAccount: ServiceAccount = {
                projectId,
                clientEmail,
                privateKey: privateKey.replace(/\\n/g, '\n'),
            };
            
            return initializeApp({
                credential: cert(serviceAccount),
                storageBucket: storageBucketName,
            }, ADMIN_APP_NAME);

        } catch (error: any) {
            console.error("Firebase Admin SDK initialization error:", error.message);
            return null;
        }
    }
    
    // This warning will show during local dev if .env is missing,
    // and on the server during build, which is expected.
    console.warn('Firebase Admin SDK environment variables are not fully set. Admin features will be disabled.');
    return null;
}

// Initialize the app safely. If it fails, adminApp will be null.
const adminApp: App | null = initializeAdmin();

// Export services, which will be null if initialization failed.
// The rest of the app is designed to handle these null values gracefully.
const adminDb: Firestore | null = adminApp ? getFirestore(adminApp) : null;
const adminStorageBucket: Bucket | null = adminApp ? getStorage(adminApp).bucket() : null;

export { adminApp, adminDb, adminStorageBucket };
