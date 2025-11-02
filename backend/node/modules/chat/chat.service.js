// -------------------------------------------------------
// 💬 Wildstride Chat Service
// -------------------------------------------------------

import prisma from "../../config/db.js";
import pythonBridge from "../../services/pythonBridge.js";
import logger from "../../utils/logger.js";

/**
 * 🔹 Save a message to DB and broadcast it via Socket.IO
 */
export async function saveMessage({ io, tripId, senderId, content, type = "text" }) {
  try {
    // 1️⃣ Save message to Prisma
    const message = await prisma.message.create({
      data: { tripId, userId: senderId, content, type },
      include: {
        user: { select: { id: true, name: true, photoUrl: true } },
      },
    });

    // 2️⃣ Cache message in Redis (latest 100)
    const cacheKey = `chat:${tripId}:latest`;
    await redisClient.lPush(cacheKey, JSON.stringify(message));
    await redisClient.lTrim(cacheKey, 0, 99);
    await redisClient.expire(cacheKey, 300);

    // 3️⃣ Broadcast in real-time
    if (io) io.to(tripId).emit("new_message", message);

    // 4️⃣ Optional: AI moderation / sentiment tagging
    pythonBridge
      .post("/api/chat/moderate", { tripId, senderId, message: content })
      .catch((err) =>
        logger.warn(`⚠️ Chat moderation failed for trip ${tripId}: ${err.message}`)
      );

    logger.info(`💬 Message saved for trip ${tripId} by user ${senderId}`);

    return message;
  } catch (err) {
    logger.error("❌ saveMessage failed:", err.message);
    throw new Error("Failed to save message");
  }
}

/**
 * 🔹 Get messages for a trip (with pagination + Redis cache)
 */
export async function getMessages(tripId, page = 1, limit = 50) {
  try {
    const cacheKey = `chat:${tripId}:page:${page}`;

    // Try cache first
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
      orderBy: { createdAt: "asc" },
      skip: (page - 1) * limit,
      take: limit,
    });

    // Cache for 5 minutes
    await redisClient.setEx(cacheKey, 300, JSON.stringify(messages));

    return messages;
  } catch (err) {
    logger.error("❌ getMessages failed:", err.message);
    throw new Error("Failed to load messages");
  }
}

/**
 * 🔹 Delete a message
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

    await prisma.message.delete({ where: { id: messageId } });
    logger.info(`🗑️ Message ${messageId} deleted by user ${userId}`);

    return { success: true };
  } catch (err) {
    logger.error("❌ deleteMessage failed:", err.message);
    throw new Error(err.message || "Failed to delete message");
  }
}
