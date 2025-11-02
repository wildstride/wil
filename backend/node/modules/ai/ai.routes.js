// -------------------------------------------------------
// 🤖 Wildstride AI Integration Routes (Node → Python Bridge)
// -------------------------------------------------------

import express from "express";
import pythonBridge from "../../services/pythonBridge.js";
import { requireAuth } from "../auth/auth.middleware.js";
import logger from "../../utils/logger.js";

const router = express.Router();

/**
 * 🧭 POST /api/ai/buddy
 * Forward request to Python Buddy Matching API
 */
router.post("/buddy", requireAuth, async (req, res) => {
  const token = req.headers.authorization?.split(" ")[1];
  try {
    logger.info(`🎯 [AI] Requesting buddy matches for user ${req.user.userId}`);
    const data = await pythonBridge.post("/api/match/recommendations", req.body, { token });
    res.status(200).json({
      success: true,
      source: "python",
      message: "Buddy recommendations fetched successfully",
      data,
    });
  } catch (error) {
    logger.error(`❌ Buddy AI Error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: "Failed to fetch buddy recommendations",
      detail: error.message,
    });
  }
});

/**
 * 🌍 GET /api/ai/trips
 * Fetch personalized trip recommendations
 */
router.get("/trips", requireAuth, async (req, res) => {
  const token = req.headers.authorization?.split(" ")[1];
  try {
    logger.info(`🌍 [AI] Fetching trip recommendations for user ${req.user.userId}`);
    const data = await pythonBridge.get("/api/trips/recommended", { user_id: req.user.userId }, { token });
    res.status(200).json({
      success: true,
      source: "python",
      message: "Trip recommendations retrieved successfully",
      data,
    });
  } catch (error) {
    logger.error(`❌ Trip AI Error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: "Failed to fetch trip recommendations",
      detail: error.message,
    });
  }
});

/**
 * 📊 GET /api/ai/analytics
 * Fetch engagement analytics from Python FastAPI
 */
router.get("/analytics", requireAuth, async (req, res) => {
  const token = req.headers.authorization?.split(" ")[1];
  try {
    logger.info(`📊 [AI] Fetching engagement analytics for user ${req.user.userId}`);
    const data = await pythonBridge.get("/api/analytics/engagement", {}, { token });
    res.status(200).json({
      success: true,
      source: "python",
      message: "Analytics fetched successfully",
      data,
    });
  } catch (error) {
    logger.error(`❌ Analytics AI Error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: "Failed to fetch analytics data",
      detail: error.message,
    });
  }
});

/**
 * 🧠 POST /api/ai/profile-filter
 * Forward content to Python AI toxicity/spam filter
 */
router.post("/profile-filter", requireAuth, async (req, res) => {
  const token = req.headers.authorization?.split(" ")[1];
  try {
    logger.info(`🧠 [AI] Filtering user-generated content for user ${req.user.userId}`);
    const data = await pythonBridge.post("/api/profile/ai/filter", req.body, { token });
    res.status(200).json({
      success: true,
      source: "python",
      message: "Profile content filtered successfully",
      data,
    });
  } catch (error) {
    logger.error(`❌ Profile Filter Error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: "Failed to filter profile content",
      detail: error.message,
    });
  }
});

export default router;
