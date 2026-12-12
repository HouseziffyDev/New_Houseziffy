import type { RequestHandler } from "express";
import { getFirebaseAdminAuth } from "../lib/firebase-admin.js";

export const requireAdmin: RequestHandler = async (request, response, next) => {
  const authorization = request.get("authorization");
  const token = authorization?.match(/^Bearer\s+(.+)$/i)?.[1]?.trim();

  if (!token) {
    response.status(401).json({ success: false, message: "Authentication required." });
    return;
  }

  let firebaseAuth;
  try {
    firebaseAuth = getFirebaseAdminAuth();
  } catch (error) {
    console.error("Firebase Admin configuration error:", error);
    response.status(500).json({ success: false, message: "Admin authentication is unavailable." });
    return;
  }

  let decodedToken;
  try {
    decodedToken = await firebaseAuth.verifyIdToken(token);
  } catch {
    response.status(401).json({ success: false, message: "Invalid authentication token." });
    return;
  }

  const email = decodedToken.email?.trim().toLowerCase();
  if (decodedToken.email_verified !== true || !email) {
    response.status(403).json({ success: false, message: "Admin access is restricted." });
    return;
  }

  const adminEmails = (process.env.ADMIN_EMAILS || "")
    .split(",")
    .map((adminEmail) => adminEmail.trim().toLowerCase())
    .filter(Boolean);

  if (!adminEmails.includes(email)) {
    response.status(403).json({ success: false, message: "Admin access is restricted." });
    return;
  }

  next();
};
