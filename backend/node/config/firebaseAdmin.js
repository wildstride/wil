// -------------------------------------------------------
// 🔥 Firebase Admin SDK Configuration
// -------------------------------------------------------

import admin from "firebase-admin";
import dotenv from "dotenv";

dotenv.config();

// 🧹 Helper: clean quotes, escape characters, and trim whitespace
const cleanEnv = (value) =>
  value ? value.replace(/^"|"$/g, "").trim() : undefined;

// 🧩 Firebase service account credentials
const serviceAccount = {
  projectId: cleanEnv(process.env.FIREBASE_PROJECT_ID),
  clientEmail: cleanEnv(process.env.FIREBASE_CLIENT_EMAIL),
  privateKey: cleanEnv(process.env.FIREBASE_PRIVATE_KEY)
    ? cleanEnv(process.env.FIREBASE_PRIVATE_KEY).replace(/\\n/g, "\n")
    : undefined,
};

// 🧠 Sanity check for environment variables
if (!serviceAccount.projectId || !serviceAccount.clientEmail || !serviceAccount.privateKey) {
  console.error("❌ Missing Firebase environment variables — check your .env file!");
} else {
  // 🚀 Initialize Firebase only once
  if (!admin.apps.length) {
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
      storageBucket: cleanEnv(process.env.FIREBASE_STORAGE_BUCKET),
    });

    console.log(`🔥 Firebase Admin initialized for project: ${serviceAccount.projectId}`);
  } else {
    console.log("⚡ Firebase Admin already initialized");
  }
}

// ✅ Export the initialized Firebase Admin instance
export default admin;
