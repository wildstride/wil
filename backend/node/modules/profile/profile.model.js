// -------------------------------------------------------
// 👤 Wildstride Profile Model (Prisma + Redis)
// -------------------------------------------------------

import prisma from "../../config/db.js";
import logger from "../../utils/logger.js";

/**
 * 🔹 Fetch a user profile by ID (with optional Redis cache)
 */
export async function getProfileById(userId) {
  try {
    const cacheKey = `user:${userId}:profile`;

    // Try Redis cache first
    const cached = await redisClient.get(cacheKey);
    if (cached) {
      logger.info(`📦 Profile cache hit for user ${userId}`);
      return JSON.parse(cached);
    }

    // Fallback to DB query
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        bio: true,
        photoUrl: true,
        location: true,
        interests: true,
        languages: true,
        socialLinks: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) return null;

    // Cache result for 5 minutes
    await redisClient.setEx(cacheKey, 300, JSON.stringify(user));
    return user;
  } catch (err) {
    logger.error("❌ getProfileById failed:", err.message);
    throw err;
  }
}

/**
 * 🔹 Update user profile (partial update)
 */
export async function updateProfileById(userId, updates) {
  try {
    const updated = await prisma.user.update({
      where: { id: userId },
      data: updates,
    });

    // Invalidate cache
    const cacheKey = `user:${userId}:profile`;
    await redisClient.del(cacheKey);

    logger.info(`✅ Profile updated for user ${userId}`);
    return updated;
  } catch (err) {
    logger.error("❌ updateProfileById failed:", err.message);
    throw err;
  }
}

/**
 * 🔹 Fetch another user’s public profile
 */
export async function getPublicProfile(userId) {
  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        photoUrl: true,
        bio: true,
        location: true,
        interests: true,
      },
    });
    return user;
  } catch (err) {
    logger.error("❌ getPublicProfile failed:", err.message);
    throw err;
  }
}
