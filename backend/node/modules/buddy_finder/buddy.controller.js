// -------------------------------------------------------
// 🧭 Wildstride Buddy Finder Controller
// -------------------------------------------------------

import * as buddyService from "./buddy.service.js";
import response from "../../utils/response.js";
import logger from "../../utils/logger.js";
import pythonBridge from "../../services/pythonBridge.js";

/**
 * 🔹 POST /api/buddy
 * Body: { preferences, radiusKm }
 * Creates or updates a user's buddy preferences.
 */
export async function createBuddy(req, res, next) {
  try {
    const userId = req.user?.userId;
    const { preferences = {}, radiusKm = 10 } = req.body;

    if (!userId) return response.error(res, "Unauthorized request", 401);
    if (!preferences || typeof preferences !== "object")
      return response.error(res, "Invalid or missing preferences", 400);

    // ✅ Create or update buddy profile
    const buddy = await buddyService.createBuddy(userId, preferences, radiusKm);

    // 🤖 Optional: Trigger AI matching engine in Python FastAPI
    pythonBridge
      .post("/api/match/recommendations", {
        userId,
        preferences,
        radiusKm,
      })
      .then((r) =>
        logger.info(`AI match triggered for user ${userId}: ${r.status}`)
      )
      .catch((err) =>
        logger.warn(`AI match sync failed for user ${userId}: ${err.message}`)
      );

    return response.success(res, {
      message: "Buddy preferences saved successfully",
      buddy,
    });
  } catch (err) {
    logger.error("❌ createBuddy failed:", err.message);
    next(err);
  }
}

/**
 * 🔹 GET /api/buddy
 * Fetches the logged-in user's buddy profile and matches.
 */
export async function getBuddy(req, res, next) {
  try {
    const userId = req.user?.userId;
    if (!userId) return response.error(res, "Unauthorized request", 401);

    const buddy = await buddyService.getBuddy(userId);
    if (!buddy) return response.error(res, "Buddy profile not found", 404);

    // ✅ Optionally fetch live AI recommendations
    const aiMatches = await pythonBridge
      .get(`/api/match/recommendations?userId=${userId}`)
      .then((r) => r.data || [])
      .catch(() => []);

    return response.success(res, {
      buddy,
      recommendations: aiMatches,
    });
  } catch (err) {
    logger.error("❌ getBuddy failed:", err.message);
    next(err);
  }
}
