// -------------------------------------------------------
// 🧭 Wildstride Trip Routes
// -------------------------------------------------------

import express from "express";
import * as tripController from "./trip.controller.js";
import { requireAuth } from "../auth/auth.middleware.js";
import pythonBridge from "../../services/pythonBridge.js";

const router = express.Router();

// -------------------------------------------------------
// 🧩 Core Trip Routes (Local DB)
// -------------------------------------------------------

router.post("/", requireAuth, tripController.createTrip);
router.post("/:id/join", requireAuth, tripController.joinTrip);

// -------------------------------------------------------
// 🤖 AI-Driven Trip Recommendations (Python FastAPI Bridge)
// -------------------------------------------------------

// 🔹 Get personalized trip recommendations for a user
router.post("/recommendations", requireAuth, async (req, res) => {
  try {
    const userId = req.user?.uid;
    const payload = { userId, ...req.body };

    const recommendations = await pythonBridge.post(
      "/api/trips/recommendations",
      payload
    );

    res.json({
      status: "success",
      source: "python",
      recommendations,
    });
  } catch (error) {
    console.error("❌ Trip Recommendation Error:", error.message);
    res.status(500).json({ error: "Failed to fetch trip recommendations" });
  }
});

// 🔹 Get trending or nearby trips (explore feed)
router.get("/discover", requireAuth, async (req, res) => {
  try {
    const params = {
      lat: req.query.lat,
      lng: req.query.lng,
      radius: req.query.radius || 50,
    };

    const trips = await pythonBridge.get("/api/trips/discover", params);

    res.json({
      status: "success",
      source: "python",
      trips,
    });
  } catch (error) {
    console.error("❌ Trip Discover Error:", error.message);
    res.status(500).json({ error: "Failed to fetch discover trips" });
  }
});

// 🔹 Get trip analytics or insights
router.get("/:id/analytics", requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const analytics = await pythonBridge.get(`/api/trips/${id}/analytics`);
    res.json({ status: "success", analytics });
  } catch (error) {
    console.error("❌ Trip Analytics Error:", error.message);
    res.status(500).json({ error: "Failed to fetch trip analytics" });
  }
});

export default router;
