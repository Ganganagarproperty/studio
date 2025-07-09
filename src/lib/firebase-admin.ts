
'use server';

import admin from 'firebase-admin';
import type { App } from 'firebase-admin/app';
import { getAuth, type Auth } from 'firebase-admin/auth';
import { getFirestore, type Firestore } from 'firebase-admin/firestore';
import { getStorage } from 'firebase-admin/storage';
import type { Bucket } from '@google-cloud/storage';

let app: App;
let db: Firestore | undefined;
let auth: Auth | undefined;
let storageBucket: Bucket | undefined;

try {
  const projectId = process.env.GPH_PROJECT_ID;
  const clientEmail = process.env.GPH_CLIENT_EMAIL;
  // The private key from .env needs to have its newlines escaped.
  const privateKey = process.env.GPH_PRIVATE_KEY?.replace(/\\n/g, '\n');
  
  // Directly use the correct storage bucket name for the server.
  // DO NOT use NEXT_PUBLIC_ variables on the server.
  const storageBucketName = 'ganganagar-homes-hub.appspot.com';

  if (!admin.apps.length) {
    // Initialize with service account credentials if they are provided
    if (projectId && clientEmail && privateKey) {
      app = admin.initializeApp({
        credential: admin.credential.cert({ projectId, clientEmail, privateKey }),
        storageBucket: storageBucketName,
      });
    } else {
      // This fallback is for environments like Firebase Hosting where ADC are available.
      // It might not work locally without `gcloud auth login`.
      // The explicit credential method is more reliable for local/containerized dev.
      console.warn("Firebase Admin SDK initializing with Application Default Credentials.");
      app = admin.initializeApp();
    }
  } else {
    app = admin.app();
  }

  db = getFirestore(app);
  auth = getAuth(app);
  // If initializeApp was called with storageBucket, this will get that bucket.
  // If not, it gets the default bucket if one is associated with the project.
  storageBucket = getStorage(app).bucket();

} catch (error: any) {
  console.error('CRITICAL: Firebase Admin SDK initialization failed. Error:', error.message);
  // Set services to undefined so the app can run without crashing.
  // Consumers of these services must handle the undefined case.
  db = undefined;
  auth = undefined;
  storageBucket = undefined;
}

export { db, auth, storageBucket };
