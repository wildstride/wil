// -------------------------------------------------------
// 🔐 Wildstride Auth Service
// -------------------------------------------------------

import admin from "../../config/firebaseAdmin.js";
import prisma from "../../config/db.js"; // ✅ Correct import
import jwtUtil from "../../utils/jwt.js";
import logger from "../../utils/logger.js";
import pythonBridge from "../../services/pythonBridge.js"; // ✅ For AI backend sync

/**
 * 🔹 Verify Firebase ID token and return decoded payload
 */
export async function verifyFirebaseToken(idToken) {
  try {
    const decoded = await admin.auth().verifyIdToken(idToken);
    return decoded;
  } catch (err) {
    logger.error("❌ Firebase token verification failed:", err.message);
    throw new Error("Invalid Firebase token");
  }
}

/**
 * 🔹 Sync Firebase user with Prisma (create/update)
 */
export async function syncUserProfile(firebaseUid) {
  try {
    const fbUser = await admin.auth().getUser(firebaseUid);

    let user = await prisma.user.findUnique({
      where: { firebaseUid },
    });

    if (user) {
      // 🔁 Update returning user info
      user = await prisma.user.update({
        where: { firebaseUid },
        data: {
          name: fbUser.displayName || user.name,
          email: fbUser.email || user.email,
          photoUrl: fbUser.photoURL || user.photoUrl,
          lastLoginAt: new Date(),
        },
      });
    } else {
      // 🆕 Create new user record
      user = await prisma.user.create({
        data: {
          firebaseUid,
          name: fbUser.displayName || "",
          email: fbUser.email,
          photoUrl: fbUser.photoURL,
          createdAt: new Date(),
          lastLoginAt: new Date(),
        },
      });
    }

    // 🔗 Sync user to AI backend (non-blocking)
    pythonBridge
      .post("/api/auth/ai/register", {
        userId: user.id,
        email: user.email,
        name: user.name,
      })
      .catch((err) => logger.warn("AI sync skipped:", err.message));

    return user;
  } catch (err) {
    logger.error("❌ syncUserProfile failed:", err.message);
    throw new Error("User sync failed");
  }
}

/**
 * 🔹 Issue a single JWT access token
 */
export function issueJwt(user) {
  return jwtUtil.generateToken({
    userId: user.id,
    firebaseUid: user.firebaseUid,
  });
}

/**
 * 🔹 Issue both access + refresh tokens
 */
export function issueJwtPair(user) {
  const accessToken = jwtUtil.generateToken(
    { userId: user.id, firebaseUid: user.firebaseUid },
    "access"
  );
  const refreshToken = jwtUtil.generateToken(
    { userId: user.id },
    "refresh"
  );

  return { accessToken, refreshToken };
}
