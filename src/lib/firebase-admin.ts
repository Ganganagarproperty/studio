
'use server';

import admin from 'firebase-admin';
import type { App } from 'firebase-admin/app';
import type { Firestore } from 'firebase-admin/firestore';
import type { Auth } from 'firebase-admin/auth';
import type { Bucket } from '@google-cloud/storage';

let app: App | undefined;
let db: Firestore | undefined;
let auth: Auth | undefined;
let storageBucket: Bucket | undefined;

try {
  const projectId = process.env.GPH_PROJECT_ID;
  const clientEmail = process.env.GPH_CLIENT_EMAIL;
  const privateKey = process.env.GPH_PRIVATE_KEY?.replace(/\\n/g, '\n');
  const storageBucketName = process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET;

  if (!projectId || !clientEmail || !privateKey || !storageBucketName) {
    throw new Error('Firebase Admin SDK environment variables are not fully set.');
  }

  if (!admin.apps.length) {
    app = admin.initializeApp({
      credential: admin.credential.cert({
        projectId,
        clientEmail,
        privateKey,
      }),
      storageBucket: storageBucketName,
    });
  } else {
    app = admin.app();
  }

  db = admin.firestore(app);
  auth = admin.auth(app);
  storageBucket = admin.storage(app).bucket();

} catch (error: any) {
  console.error('CRITICAL: Firebase Admin SDK initialization failed.', error.message);
  // Set services to undefined so the app can run in a degraded mode
  db = undefined;
  auth = undefined;
  storageBucket = undefined;
}

export { db, auth, storageBucket };
