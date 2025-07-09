
'use server';

import admin from 'firebase-admin';

// Check if the app is already initialized to prevent errors
if (!admin.apps.length) {
  try {
    const privateKey = process.env.GPH_PRIVATE_KEY?.replace(/\\n/g, '\n');

    if (!process.env.GPH_PROJECT_ID || !process.env.GPH_CLIENT_EMAIL || !privateKey) {
        throw new Error("Missing Firebase Admin SDK credentials in environment variables.");
    }

    admin.initializeApp({
      credential: admin.credential.cert({
        projectId: process.env.GPH_PROJECT_ID,
        clientEmail: process.env.GPH_CLIENT_EMAIL,
        privateKey,
      }),
      storageBucket: `${process.env.GPH_PROJECT_ID}.appspot.com`,
    });
  } catch (error) {
    console.error("Firebase Admin initialization error:", error);
    // Don't re-throw to avoid crashing the server during startup if env vars are missing
  }
}

const db = admin.apps.length ? admin.firestore() : undefined;
const auth = admin.apps.length ? admin.auth() : undefined;
const storageBucket = admin.apps.length ? admin.storage().bucket() : undefined;

export { db, auth, storageBucket };
