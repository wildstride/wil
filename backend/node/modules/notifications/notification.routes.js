// -------------------------------------------------------
// 🔔 Wildstride Notification Routes
// -------------------------------------------------------

import express from "express";
import * as notificationController from "./notification.controller.js";
import { requireAuth } from "../auth/auth.middleware.js";
import pythonBridge from "../../services/pythonBridge.js";

const router = express.Router();

// -------------------------------------------------------
// 📩 Core Notification Routes (Local DB / Firestore)
// -------------------------------------------------------

// 🔹 Send a new notification
router.post("/send", requireAuth, notificationController.sendNotification);

// 🔹 Mark a specific notification as read
router.post("/:id/read", requireAuth, notificationController.markAsRead);

// -------------------------------------------------------
// 🤖 AI-Driven Smart Notifications (Python FastAPI)
// -------------------------------------------------------

// 🔹 Get prioritized notifications (AI ranks by importance, urgency, context)
router.get("/smart-feed", requireAuth, async (req, res) => {
  try {
    const userId = req.user?.uid;
    const smartFeed = await pythonBridge.post("/api/notifications/smart-feed", { userId });

    res.json({
      status: "success",
      source: "python",
      smartFeed,
    });
  } catch (error) {
    console.error("❌ Smart Feed Error:", error.message);
    res.status(500).json({ error: "Failed to fetch smart notification feed" });
  }
});

// 🔹 Get user’s notification preferences (from Python AI)
router.get("/preferences", requireAuth, async (req, res) => {
  try {
    const userId = req.user?.uid;
    const prefs = await pythonBridge.get("/api/notifications/preferences", { userId });
    res.json({
      status: "success",
      source: "python",
      preferences: prefs,
    });
  } catch (error) {
    console.error("❌ Preferences Fetch Error:", error.message);
    res.status(500).json({ error: "Failed to fetch notification preferences" });
  }
});

// 🔹 Test route for Redis + Socket notification delivery
router.get("/test/realtime", requireAuth, async (req, res) => {
  try {
    const payload = {
      type: "test",
      title: "🚀 Real-Time Test",
      message: "If you received this instantly, sockets are working perfectly!",
      timestamp: new Date().toISOString(),
    };

    // Emit via Socket.IO broadcast (global)
    req.io?.emit("notification", payload);

    res.json({
      status: "success",
      message: "Test notification broadcasted successfully",
      payload,
    });
  } catch (error) {
    console.error("❌ Realtime Notification Test Error:", error.message);
    res.status(500).json({ error: "Failed to send test notification" });
  }
});

export default router;
