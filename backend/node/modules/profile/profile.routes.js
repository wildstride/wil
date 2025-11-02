// -------------------------------------------------------
// 🧑 Wildstride Profile Routes
// -------------------------------------------------------

import express from "express";
import * as profileController from "./profile.controller.js";
import { requireAuth } from "../auth/auth.middleware.js";
import pythonBridge from "../../services/pythonBridge.js";

const router = express.Router();

// -------------------------------------------------------
// 🧩 Core Profile Routes (Local DB / Firestore)
// -------------------------------------------------------

// 🔹 Get current user profile
router.get("/", requireAuth, profileController.getProfile);

// 🔹 Update profile info (bio, interests, etc.)
router.put("/", requireAuth, profileController.updateProfile);

// -------------------------------------------------------
// 🤖 AI-Powered Profile Intelligence (via Python FastAPI)
// -------------------------------------------------------

// 🔹 Filter and discover users based on AI profile matching
router.post("/ai/filter", requireAuth, async (req, res) => {
  try {
    const userId = req.user?.uid;
    const filters = req.body;

    const filteredProfiles = await pythonBridge.post("/api/profile/ai/filter", {
      userId,
      ...filters,
    });

    res.json({
      status: "success",
      source: "python",
      filteredProfiles,
    });
  } catch (error) {
    console.error("❌ AI Profile Filter Error:", error.message);
    res.status(500).json({ error: "Failed to filter profiles via AI" });
  }
});

// 🔹 Get AI compatibility score between two users
router.post("/ai/compatibility", requireAuth, async (req, res) => {
  try {
    const { userA, userB } = req.body;
    const score = await pythonBridge.post("/api/profile/ai/compatibility", { userA, userB });

    res.json({
      status: "success",
      source: "python",
      compatibilityScore: score,
    });
  } catch (error) {
    console.error("❌ AI Compatibility Error:", error.message);
    res.status(500).json({ error: "Failed to calculate compatibility score" });
  }
});

// 🔹 Get AI insights about the user (personality tags, travel style, badges, etc.)
router.get("/ai/insights", requireAuth, async (req, res) => {
  try {
    const userId = req.user?.uid;
    const insights = await pythonBridge.get("/api/profile/ai/insights", { userId });

    res.json({
      status: "success",
      source: "python",
      insights,
    });
  } catch (error) {
    console.error("❌ AI Insights Error:", error.message);
    res.status(500).json({ error: "Failed to fetch AI insights" });
  }
});

export default router;
