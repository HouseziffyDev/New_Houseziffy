import { getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";

export function getFirebaseAdminAuth() {
  const projectId = process.env.FIREBASE_PROJECT_ID;

  if (!projectId?.trim()) {
    throw new Error("Missing required environment variable: FIREBASE_PROJECT_ID");
  }

  const app =
    getApps().find((candidate) => candidate.name === "[DEFAULT]") ??
    initializeApp({ projectId });

  return getAuth(app);
}
