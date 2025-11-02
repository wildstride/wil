// -------------------------------------------------------
// 🧭 Wildstride Buddy Service
// -------------------------------------------------------

import * as buddyModel from "./buddy.model.js";
import prisma from "../../config/db.js";
import pythonBridge from "../../services/pythonBridge.js";
import logger from "../../utils/logger.js";

/**
 * 🔹 Create or update buddy profile
 * Handles both new users and returning users.
 */
export async function createBuddy(userId, preferences, radiusKm = 10) {
  try {
    const buddy = await buddyModel.upsertBuddy(userId, preferences, radiusKm);

    // 🤖 Trigger AI sync (non-blocking)
    pythonBridge
      .post("/api/match/recommendations", {
        userId,
        preferences,
        radiusKm,
      })
      .then(() => logger.info(`AI sync triggered for user ${userId}`))
      .catch((err) =>
        logger.warn(`AI sync failed for user ${userId}: ${err.message}`)
      );

    return buddy;
  } catch (err) {
    logger.error("❌ createBuddy failed:", err.message);
    throw new Error("Failed to create or update buddy");
  }
}

/**
 * 🔹 Get buddy profile by user ID (with Redis caching)
 */
export async function getBuddy(userId) {
  try {
    const cached = await redisClient.get(`buddy:${userId}`);
    if (cached) {
      logger.info(`📦 Buddy profile cache hit for user ${userId}`);
      return JSON.parse(cached);
    }

    const buddy = await buddyModel.getBuddyByUserId(userId);
    if (!buddy) throw new Error("Buddy profile not found");

    await redisClient.setEx(`buddy:${userId}`, 300, JSON.stringify(buddy));
    return buddy;
  } catch (err) {
    logger.error("❌ getBuddy failed:", err.message);
    throw err;
  }
}

/**
 * 🔹 Update buddy preferences or radius
 */
export async function updateBuddy(userId, data) {
  try {
    const buddy = await buddyModel.upsertBuddy(
      userId,
      data.preferences,
      data.radiusKm
    );
    await redisClient.del(`buddy:${userId}`); // invalidate cache
    return buddy;
  } catch (err) {
    logger.error("❌ updateBuddy failed:", err.message);
    throw new Error("Failed to update buddy");
  }
}

/**
 * 🔹 Delete buddy profile
 */
export async function deleteBuddy(userId) {
  try {
    await redisClient.del(`buddy:${userId}`);
    return await buddyModel.deleteBuddy(userId);
  } catch (err) {
    logger.error("❌ deleteBuddy failed:", err.message);
    throw new Error("Failed to delete buddy");
  }
}

/**
 * 🔹 Find nearby buddies using location filters
 */
export async function findNearby(userId, lat, lon, radiusKm = 25) {
  try {
    const nearby = await buddyModel.findNearbyBuddies(userId, lat, lon, radiusKm);
    logger.info(`🌍 Found ${nearby.length} nearby buddies for user ${userId}`);
    return nearby;
  } catch (err) {
    logger.error("❌ findNearby failed:", err.message);
    throw new Error("Failed to find nearby buddies");
  }
}
