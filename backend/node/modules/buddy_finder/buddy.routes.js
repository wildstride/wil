// -------------------------------------------------------
// 🤖 Wildstride Buddy AI Recommendation Routes
// -------------------------------------------------------

import express from "express";
import pythonBridge from "../../services/pythonBridge.js";
import { requireAuth } from "../auth/auth.middleware.js";
import response from "../../utils/response.js";
import logger from "../../utils/logger.js";

const router = express.Router();

/**
 * 🔹 POST /api/buddy/ai/recommendations
 * Fetches AI-generated buddy recommendations from Python FastAPI
 * Body: { userId, preferences, location, radiusKm }
 */
router.post("/recommendations", requireAuth, async (req, res, next) => {
  try {
    const { userId, preferences, location, radiusKm } = req.body;

    // ✅ Basic input validation
    if (!preferences || !location)
      return response.error(res, "Missing required fields: preferences, location", 400);

    // ✅ Prepare payload for Python API
    const payload = {
      userId: req.user?.userId || userId,
      preferences,
      location,
      radiusKm: radiusKm || 50, // Default 50km radius
    };

    // ✅ Send request to Python FastAPI backend
    const aiResponse = await pythonBridge.post("/api/match/recommendations", payload, {
      timeout: 8000, // 8 seconds timeout to avoid hanging requests
    });

    logger.info(`🤖 Buddy AI recommendations fetched for user ${payload.userId}`);
    return response.success(res, {
      message: "Buddy recommendations generated successfully",
      data: aiResponse,
    });
  } catch (error) {
    logger.error("❌ Buddy AI API error:", error.message);
    next(error);
  }
});

export default router;
