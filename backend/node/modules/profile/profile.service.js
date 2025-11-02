// -------------------------------------------------------
// 👤 Wildstride Profile Service
// -------------------------------------------------------

import * as profileModel from "./profile.model.js";
import logger from "../../utils/logger.js";

/**
 * 🔹 Get the current user's profile
 */
export async function getProfile(userId) {
  try {
    const profile = await profileModel.getProfileById(userId);
    if (!profile) throw new Error("Profile not found");
    return profile;
  } catch (err) {
    logger.error(`❌ getProfile failed for user ${userId}:`, err.message);
    throw err;
  }
}

/**
 * 🔹 Update user profile (partial updates supported)
 */
export async function updateProfile(userId, data) {
  try {
    if (!data || Object.keys(data).length === 0) {
      throw new Error("No update data provided");
    }

    const updatedProfile = await profileModel.updateProfileById(userId, data);

    logger.info(`✅ Profile updated successfully for user ${userId}`);
    return updatedProfile;
  } catch (err) {
    logger.error(`❌ updateProfile failed for user ${userId}:`, err.message);
    throw err;
  }
}

/**
 * 🔹 Get another user's public profile (for viewing)
 */
export async function getPublicProfile(userId) {
  try {
    const profile = await profileModel.getPublicProfile(userId);
    if (!profile) throw new Error("User not found");
    return profile;
  } catch (err) {
    logger.error(`❌ getPublicProfile failed for user ${userId}:`, err.message);
    throw err;
  }
}

/**
 * 🔹 (Optional) Sync profile to Firestore for hybrid data layer
 * This ensures that Firestore mirrors the Prisma user record.
 */
export async function syncProfileToFirestore(userId, firestore) {
  try {
    const profile = await profileModel.getProfileById(userId);
    if (!profile) throw new Error("Profile not found");

    const userRef = firestore.collection("users").doc(userId);
    await userRef.set(profile, { merge: true });

    logger.info(`🔥 Firestore synced for user ${userId}`);
    return true;
  } catch (err) {
    logger.error(`❌ syncProfileToFirestore failed for user ${userId}:`, err.message);
    throw err;
  }
}
