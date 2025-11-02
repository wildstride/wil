// -------------------------------------------------------
// 🧭 Wildstride Buddy Model Wrapper (Prisma + Redis)
// -------------------------------------------------------

import prisma from "../../config/db.js";
import logger from "../../utils/logger.js";

/**
 * 🔹 Create or update a buddy profile
 */
export async function upsertBuddy(userId, preferences, radiusKm) {
  try {
    const buddy = await prisma.buddy.upsert({
      where: { userId },
      update: {
        preferences,
        radiusKm,
        updatedAt: new Date(),
      },
      create: {
        userId,
        preferences,
        radiusKm,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      include: { user: true },
    });

    // 🧠 Cache in Redis (5 minutes)
    await redisClient.setEx(`buddy:${userId}`, 300, JSON.stringify(buddy));

    return buddy;
  } catch (err) {
    logger.error("❌ upsertBuddy failed:", err.message);
    throw err;
  }
}

/**
 * 🔹 Get a buddy profile by user ID
 */
export async function getBuddyByUserId(userId) {
  try {
    // Check Redis cache first
    const cached = await redisClient.get(`buddy:${userId}`);
    if (cached) return JSON.parse(cached);

    const buddy = await prisma.buddy.findUnique({
      where: { userId },
      include: { user: true },
    });

    if (buddy) {
      await redisClient.setEx(`buddy:${userId}`, 300, JSON.stringify(buddy));
    }

    return buddy;
  } catch (err) {
    logger.error("❌ getBuddyByUserId failed:", err.message);
    throw err;
  }
}

/**
 * 🔹 Delete buddy profile
 */
export async function deleteBuddy(userId) {
  try {
    const buddy = await prisma.buddy.delete({ where: { userId } });
    await redisClient.del(`buddy:${userId}`);
    return buddy;
  } catch (err) {
    logger.error("❌ deleteBuddy failed:", err.message);
    throw err;
  }
}

/**
 * 🔹 Find nearby buddies (for recommendations)
 */
export async function findNearbyBuddies(userId, lat, lon, radiusKm = 25) {
  try {
    const buddies = await prisma.$queryRaw`
      SELECT b.*, u."name", u."photoUrl"
      FROM "Buddy" b
      JOIN "User" u ON u.id = b."userId"
      WHERE earth_distance(
        ll_to_earth(b."latitude", b."longitude"),
        ll_to_earth(${lat}, ${lon})
      ) < ${radiusKm * 1000} AND b."userId" != ${userId}
    `;
    return buddies;
  } catch (err) {
    logger.error("❌ findNearbyBuddies failed:", err.message);
    throw err;
  }
}
