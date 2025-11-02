// -------------------------------------------------------
// 💬 Wildstride Chat Controller
// -------------------------------------------------------

import * as chatService from "./chat.service.js";
import response from "../../utils/response.js";
import logger from "../../utils/logger.js";
import pythonBridge from "../../services/pythonBridge.js";

/**
 * 🔹 GET /api/chat/:tripId
 * Query: ?page=1&limit=50
 * Returns messages for a given trip (with pagination).
 */
export async function getMessages(req, res, next) {
  try {
    const { tripId } = req.params;
    const page = parseInt(req.query.page || "1", 10);
    const limit = parseInt(req.query.limit || "50", 10);

    if (!tripId) return response.error(res, "Missing tripId", 400);

    const messages = await chatService.getMessages(tripId, page, limit);

    return response.success(res, {
      tripId,
      page,
      limit,
      count: messages.length,
      messages,
    });
  } catch (err) {
    logger.error("❌ getMessages failed:", err.message);
    next(err);
  }
}

/**
 * 🔹 POST /api/chat/:tripId
 * Body: { message }
 * Creates a new message in the trip chat.
 */
export async function sendMessage(req, res, next) {
  try {
    const { tripId } = req.params;
    const { message } = req.body;
    const userId = req.user?.userId;

    if (!tripId || !message) return response.error(res, "Missing fields", 400);
    if (!userId) return response.error(res, "Unauthorized", 401);

    const newMessage = await chatService.createMessage(tripId, userId, message);

    // Optional: trigger AI moderation or sentiment tagging (non-blocking)
    pythonBridge
      .post("/api/chat/moderate", { message, tripId, userId })
      .catch((err) =>
        logger.warn(`⚠️ Chat moderation failed for trip ${tripId}: ${err.message}`)
      );

    return response.success(res, {
      message: "Message sent successfully",
      newMessage,
    });
  } catch (err) {
    logger.error("❌ sendMessage failed:", err.message);
    next(err);
  }
}

/**
 * 🔹 DELETE /api/chat/:messageId
 * Allows users to delete their own messages.
 */
export async function deleteMessage(req, res, next) {
  try {
    const { messageId } = req.params;
    const userId = req.user?.userId;

    if (!messageId) return response.error(res, "Missing messageId", 400);

    const result = await chatService.deleteMessage(messageId, userId);

    return response.success(res, {
      message: "Message deleted successfully",
      result,
    });
  } catch (err) {
    logger.error("❌ deleteMessage failed:", err.message);
    next(err);
  }
}
