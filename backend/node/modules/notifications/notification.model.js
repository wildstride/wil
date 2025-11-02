// -------------------------------------------------------
// 🔔 Wildstride Notification Model (Prisma + Redis)
// -------------------------------------------------------

import prisma from "../../config/db.js";
import logger from "../../utils/logger.js";

/**
 * 🔹 Create and save a notification
 */
export async function createNotification(data) {
  try {
    const notification = await prisma.notification.create({
      data,
      include: {
        user: { select: { id: true, name: true, photoUrl: true } },
      },
    });

    // Cache it in Redis (for unread quick fetch)
    const cacheKey = `user:${notification.userId}:unread_notifications`;
    await redisClient.lPush(cacheKey, JSON.stringify(notification));
    await redisClient.lTrim(cacheKey, 0, 49); // Keep max 50 cached
    await redisClient.expire(cacheKey, 600); // 10 minutes TTL

    logger.info(`🔔 Notification created for user ${notification.userId}`);
    return notification;
  } catch (err) {
    logger.error("❌ createNotification failed:", err.message);
    throw err;
  }
}

/**
 * 🔹 Get all notifications for a user
 */
export async function getUserNotifications(userId) {
  try {
    const cacheKey = `user:${userId}:notifications`;

    // Try cache first
    const cached = await redisClient.get(cacheKey);
    if (cached) {
      logger.info(`📦 Notification cache hit for user ${userId}`);
      return JSON.parse(cached);
    }

    const notifications = await prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 100,
    });

    // Cache it for 10 minutes
    await redisClient.setEx(cacheKey, 600, JSON.stringify(notifications));

    return notifications;
  } catch (err) {
    logger.error("❌ getUserNotifications failed:", err.message);
    throw err;
  }
}

/**
 * 🔹 Mark notification as read
 */
export async function markAsRead(notificationId) {
  try {
    const updated = await prisma.notification.update({
      where: { id: notificationId },
      data: { isRead: true },
    });

    // Invalidate unread cache
    const cacheKey = `user:${updated.userId}:unread_notifications`;
    await redisClient.del(cacheKey);

    return updated;
  } catch (err) {
    logger.error("❌ markAsRead failed:", err.message);
    throw err;
  }
}

/**
 * 🔹 Get unread count for user (used for badge counters)
 */
export async function getUnreadCount(userId) {
  try {
    const count = await prisma.notification.count({
      where: { userId, isRead: false },
    });
    return count;
  } catch (err) {
    logger.error("❌ getUnreadCount failed:", err.message);
    throw err;
  }
}

/**
 * 🔹 Delete old notifications (cleanup)
 */
export async function deleteOldNotifications(days = 30) {
  try {
    const cutoff = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
    const deleted = await prisma.notification.deleteMany({
      where: { createdAt: { lt: cutoff } },
    });
    logger.info(`🧹 Deleted ${deleted.count} old notifications`);
    return deleted;
  } catch (err) {
    logger.error("❌ deleteOldNotifications failed:", err.message);
    throw err;
  }
}
