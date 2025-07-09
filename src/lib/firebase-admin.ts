
'use server';

import { initializeApp, getApps, cert, type App } from 'firebase-admin/app';
import { getFirestore, type Firestore } from 'firebase-admin/firestore';
import { getStorage } from 'firebase-admin/storage';

interface FirebaseAdminServices {
  app: App;
  db: Firestore;
  storageBucket: ReturnType<typeof getStorage>['bucket'];
}

let services: FirebaseAdminServices | null = null;

/**
 * Initializes and/or returns the Firebase Admin SDK services.
 * This function is designed to be crash-proof. If initialization fails
 * (e.g., due to missing environment variables), it will return null
 * and log an error instead of crashing the server.
 */
function getAdminInstance(): FirebaseAdminServices | null {
  if (services) {
    return services;
  }

  const projectId = process.env.GPH_PROJECT_ID;
  const clientEmail = process.env.GPH_CLIENT_EMAIL;
  const privateKey = process.env.GPH_PRIVATE_KEY?.replace(/\\n/g, '\n');
  const storageBucketName = process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET;
  
  const appName = 'firebase-admin-ganganagar-property';

  if (projectId && clientEmail && privateKey && storageBucketName) {
    try {
      const app = getApps().find(app => app.name === appName) || initializeApp(
        {
          credential: cert({
            projectId,
            clientEmail,
            privateKey,
          }),
          storageBucket: storageBucketName,
        },
        appName
      );

      services = {
        app,
        db: getFirestore(app),
        storageBucket: getStorage(app).bucket(),
      };
      
      return services;

    } catch (error: any) {
      console.error('Firebase Admin SDK initialization error:', error.message);
      return null;
    }
  }

  // Only log this warning if we haven't already tried and failed.
  if (!services) {
    console.warn(
      'Firebase Admin SDK environment variables are not fully set. Admin features will be disabled.'
    );
  }

  return null;
}

export { getAdminInstance };
