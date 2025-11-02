// -------------------------------------------------------
// 🔐 Wildstride Authentication Routes
// -------------------------------------------------------

import express from "express";
import * as authController from "./auth.controller.js";
import { requireAuth } from "./auth.middleware.js";
import pythonBridge from "../../services/pythonBridge.js";

const router = express.Router();

// -------------------------------------------------------
// 🧩 Core Authentication Routes (Firebase + JWT)
// -------------------------------------------------------

// 🔹 Social login (Google, Apple, Facebook, etc.)
router.post("/login", authController.login);

// 🔹 Refresh access token using valid refresh token
router.post("/refresh", authController.refresh);

// 🔹 Logout (invalidate tokens or remove active sessions)
router.post("/logout", requireAuth, authController.logout);

// 🔹 Validate JWT token (useful for Flutter auto-login)
router.get("/validate", requireAuth, authController.validateToken);

// -------------------------------------------------------
// 🤖 AI Security Layer (Python FastAPI)
// -------------------------------------------------------

// 🔹 Detect suspicious login patterns (IP/device anomaly detection)
router.post("/ai/security-check", async (req, res) => {
  try {
    const { userId, deviceInfo, ipAddress } = req.body;
    const analysis = await pythonBridge.post("/api/auth/ai/security-check", {
      userId,
      deviceInfo,
      ipAddress,
    });

    res.json({
      status: "success",
      source: "python",
      analysis,
    });
  } catch (error) {
    console.error("❌ AI Security Check Error:", error.message);
    res.status(500).json({ error: "Failed to perform AI security analysis" });
  }
});

// 🔹 Register / sync new user profile data to Firestore or AI model
router.post("/ai/register", async (req, res) => {
  try {
    const userData = req.body;
    const syncResponse = await pythonBridge.post("/api/auth/ai/register", userData);

    res.json({
      status: "success",
      source: "python",
      syncResponse,
    });
  } catch (error) {
    console.error("❌ AI Registration Sync Error:", error.message);
    res.status(500).json({ error: "Failed to sync user registration with AI backend" });
  }
});

export default router;
