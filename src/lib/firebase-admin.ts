
'use server';

import admin from 'firebase-admin';
import type { App } from 'firebase-admin/app';
import { getAuth, type Auth } from 'firebase-admin/auth';
import { getFirestore, type Firestore } from 'firebase-admin/firestore';
import type { Bucket } from '@google-cloud/storage';

let app: App;
let db: Firestore | undefined;
let auth: Auth | undefined;
let storageBucket: Bucket | undefined;

try {
  // This pattern prevents re-initializing the app on hot-reloads.
  if (!admin.apps.length) {
    // When deployed to a Firebase/Google Cloud environment, initializeApp()
    // will automatically use the project's Application Default Credentials.
    app = admin.initializeApp();
  } else {
    app = admin.app();
  }

  db = getFirestore(app);
  auth = getAuth(app);
  // Get the default bucket from storage.
  storageBucket = admin.storage(app).bucket();

} catch (error: any) {
  console.error('CRITICAL: Firebase Admin SDK initialization failed. The server will run in a degraded mode. Error:', error.message);
  // Set services to undefined so the app can run without crashing.
  // Consumers of these services must handle the undefined case.
  db = undefined;
  auth = undefined;
  storageBucket = undefined;
}

export { db, auth, storageBucket };
