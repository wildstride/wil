// -------------------------------------------------------
// 🔔 Wildstride Notification Service
// -------------------------------------------------------

import prisma from "../../config/db.js";
import admin from "../../config/firebaseAdmin.js";
import logger from "../../utils/logger.js";

/**
 * 🔹 Send a push + in-app notification and persist it
 * @param {Object} payload
 * @param {string} payload.userId - Target user ID
 * @param {string} payload.title - Notification title
 * @param {string} payload.body - Notification body
 * @param {string} [payload.type='general'] - Type of notification (trip, chat, buddy)
 * @param {Object} [payload.data={}] - Optional metadata for deep links
 * @param {Object} [io] - Optional Socket.IO instance for real-time broadcast
 */
export async function sendNotification({ userId, title, body, type = "general", data = {}, io }) {
  try {
    // 1️⃣ Validate user
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, name: true, fcmToken: true },
    });

    if (!user) throw new Error(`User ${userId} not found`);

    // 2️⃣ Create DB record
    const notification = await prisma.notification.create({
      data: {
        userId,
        title,
        body,
        type,
        data,
      },
    });

    // 3️⃣ Cache unread notifications in Redis
    const cacheKey = `user:${userId}:unread_notifications`;
    await redisClient.lPush(cacheKey, JSON.stringify(notification));
    await redisClient.lTrim(cacheKey, 0, 49); // keep max 50
    await redisClient.expire(cacheKey, 600);

    // 4️⃣ Send FCM push if available
    if (user.fcmToken) {
      await admin.messaging().send({
        token: user.fcmToken,
        notification: { title, body },
        data: {
          type,
          ...Object.entries(data).reduce((acc, [k, v]) => {
            acc[k] = String(v);
            return acc;
          }, {}),
        },
        android: { priority: "high" },
        apns: { payload: { aps: { sound: "default" } } },
      });

      logger.info(`📱 Push notification sent to user ${userId}`);
    } else {
      logger.warn(`⚠️ No FCM token found for user ${userId}`);
    }

    // 5️⃣ Emit real-time event (for in-app)
    if (io) {
      io.to(userId).emit("new_notification", notification);
    }

    return notification;
  } catch (err) {
    logger.error("❌ sendNotification failed:", err.message);
    throw err;
  }
}

/**
 * 🔹 Mark a notification as read
 */
export async function markAsRead(notificationId) {
  try {
    const notification = await prisma.notification.update({
      where: { id: notificationId },
      data: { isRead: true },
    });

    // Invalidate Redis cache for unread notifications
    const cacheKey = `user:${notification.userId}:unread_notifications`;
    await redisClient.del(cacheKey);

    logger.info(`👁️ Notification ${notificationId} marked as read`);
    return notification;
  } catch (err) {
    logger.error("❌ markAsRead failed:", err.message);
    throw err;
  }
}

/**
 * 🔹 Fetch all notifications for a user
 */
export async function getUserNotifications(userId) {
  try {
    const cacheKey = `user:${userId}:notifications`;

    const cached = await redisClient.get(cacheKey);
    if (cached) return JSON.parse(cached);

    const notifications = await prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 100,
    });

    await redisClient.setEx(cacheKey, 600, JSON.stringify(notifications));
    return notifications;
  } catch (err) {
    logger.error("❌ getUserNotifications failed:", err.message);
    throw err;
  }
}
