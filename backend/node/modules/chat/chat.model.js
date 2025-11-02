// -------------------------------------------------------
// 💬 Wildstride Chat Model (Prisma + Redis)
// -------------------------------------------------------

import prisma from "../../config/db.js";
import logger from "../../utils/logger.js";

/**
 * 🔹 Create and store a new chat message
 */
export async function createMessage(tripId, userId, content) {
  try {
    const message = await prisma.message.create({
      data: {
        tripId,
        userId,
        content,
      },
      include: {
        user: { select: { id: true, name: true, photoUrl: true } },
      },
    });

    // Cache new message for 5 minutes in Redis
    const cacheKey = `chat:${tripId}:latest`;
    await redisClient.lPush(cacheKey, JSON.stringify(message));
    await redisClient.lTrim(cacheKey, 0, 99); // keep last 100 messages
    await redisClient.expire(cacheKey, 300);

    return message;
  } catch (err) {
    logger.error("❌ createMessage failed:", err.message);
    throw err;
  }
}

/**
 * 🔹 Get messages for a trip (with pagination + Redis cache)
 */
export async function getMessages(tripId, page = 1, limit = 50) {
  try {
    const cacheKey = `chat:${tripId}:page:${page}`;

    // Try Redis cache first
    const cached = await redisClient.get(cacheKey);
    if (cached) {
      logger.info(`📦 Chat cache hit for trip ${tripId}, page ${page}`);
      return JSON.parse(cached);
    }

    const messages = await prisma.message.findMany({
      where: { tripId },
      include: {
        user: { select: { id: true, name: true, photoUrl: true } },
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    });

    // Store in cache
    await redisClient.setEx(cacheKey, 300, JSON.stringify(messages));

    return messages;
  } catch (err) {
    logger.error("❌ getMessages failed:", err.message);
    throw err;
  }
}

/**
 * 🔹 Delete a message (soft delete option)
 */
export async function deleteMessage(messageId, userId) {
  try {
    const message = await prisma.message.findUnique({
      where: { id: messageId },
      select: { userId: true },
    });

    if (!message) throw new Error("Message not found");
    if (message.userId !== userId)
      throw new Error("Not authorized to delete this message");

    const deleted = await prisma.message.delete({
      where: { id: messageId },
    });

    return deleted;
  } catch (err) {
    logger.error("❌ deleteMessage failed:", err.message);
    throw err;
  }
}

/**
 * 🔹 Get latest messages for socket real-time sync
 */
export async function getRecentMessages(tripId, limit = 20) {
  try {
    const messages = await prisma.message.findMany({
      where: { tripId },
      include: {
        user: { select: { id: true, name: true, photoUrl: true } },
      },
      orderBy: { createdAt: "desc" },
      take: limit,
    });
    return messages.reverse(); // oldest first for socket sync
  } catch (err) {
    logger.error("❌ getRecentMessages failed:", err.message);
    throw err;
  }
}
