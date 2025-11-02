// -------------------------------------------------------
// 💬 Wildstride Chat Routes
// -------------------------------------------------------

import express from "express";
import * as chatController from "./chat.controller.js";
import { requireAuth } from "../auth/auth.middleware.js";
import pythonBridge from "../../services/pythonBridge.js";

const router = express.Router();

// -------------------------------------------------------
// 📩 Core Chat Routes (Local DB / Firestore)
// -------------------------------------------------------

// 🔹 Get all chat messages for a trip or group
router.get("/:tripId", requireAuth, chatController.getMessages);

// -------------------------------------------------------
// 🤖 AI-Enhanced Chat Features (via Python FastAPI)
// -------------------------------------------------------

// 🔹 Summarize a chat thread — for trip recaps or long group chats
router.post("/summarize", requireAuth, async (req, res) => {
  try {
    const { tripId, limit = 50 } = req.body;
    const summary = await pythonBridge.post("/api/chat/summarize", { tripId, limit });

    res.json({
      status: "success",
      source: "python",
      summary,
    });
  } catch (error) {
    console.error("❌ Chat Summarization Error:", error.message);
    res.status(500).json({ error: "Failed to summarize chat" });
  }
});

// 🔹 Translate chat messages to user’s preferred language
router.post("/translate", requireAuth, async (req, res) => {
  try {
    const { messages, targetLang } = req.body;
    const translated = await pythonBridge.post("/api/chat/translate", { messages, targetLang });

    res.json({
      status: "success",
      source: "python",
      translated,
    });
  } catch (error) {
    console.error("❌ Chat Translation Error:", error.message);
    res.status(500).json({ error: "Failed to translate chat" });
  }
});

// 🔹 Smart reply suggestions (AI quick responses)
router.post("/suggestions", requireAuth, async (req, res) => {
  try {
    const { context } = req.body;
    const suggestions = await pythonBridge.post("/api/chat/suggestions", { context });

    res.json({
      status: "success",
      source: "python",
      suggestions,
    });
  } catch (error) {
    console.error("❌ Chat Suggestions Error:", error.message);
    res.status(500).json({ error: "Failed to generate smart replies" });
  }
});

export default router;
