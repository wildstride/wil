/// -------------------------------------------------------
// 🔔 Wildstride Notification Controller
// -------------------------------------------------------

import * as notificationService from "./notification.service.js";
import response from "../../utils/response.js";
import logger from "../../utils/logger.js";

/**
 * 🔹 POST /api/notifications/send
 * Body: { userId, title, body, type, data? }
 * Sends a push + in-app notification to the specified user.
 */
export async function sendNotification(req, res, next) {
  try {
    const { userId, title, body, type, data = {} } = req.body;

    if (!userId || !title || !body)
      return response.error(res, "Missing required fields", 400);

    // Create + send notification
    const notification = await notificationService.sendNotification({
      userId,
      title,
      body,
      type,
      data,
    });

    logger.info(`📨 Notification sent to user ${userId}: ${title}`);

    return response.success(res, {
      message: "Notification sent successfully",
      notification,
    });
  } catch (err) {
    logger.error("❌ sendNotification failed:", err.message);
    next(err);
  }
}

/**
 * 🔹 POST /api/notifications/:id/read
 * Marks a notification as read.
 */
export async function markAsRead(req, res, next) {
  try {
    const { id } = req.params;
    if (!id) return response.error(res, "Missing notification ID", 400);

    const notification = await notificationService.markAsRead(id);
    logger.info(`👁️ Notification ${id} marked as read`);

    return response.success(res, {
      message: "Notification marked as read",
      notification,
    });
  } catch (err) {
    logger.error("❌ markAsRead failed:", err.message);
    next(err);
  }
}

/**
 * 🔹 GET /api/notifications/user/:userId
 * Returns all notifications for a specific user.
 */
export async function getUserNotifications(req, res, next) {
  try {
    const { userId } = req.params;
    if (!userId) return response.error(res, "Missing userId", 400);

    const notifications = await notificationService.getUserNotifications(userId);

    return response.success(res, {
      count: notifications.length,
      notifications,
    });
  } catch (err) {
    logger.error("❌ getUserNotifications failed:", err.message);
    next(err);
  }
}
