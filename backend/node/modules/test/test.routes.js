// -------------------------------------------------------
// 🧪 Wildstride Backend Connectivity Test Routes
// -------------------------------------------------------

import express from "express";
import admin from "../../config/firebaseAdmin.js";
import redis from "redis";

const router = express.Router();

// -------------------------------------------------------
// 🔥 Firebase Test Route
// -------------------------------------------------------
router.get("/firebase", async (req, res) => {
  try {
    const db = admin.firestore();
    const testRef = db.collection("connectivity_test").doc("status");

    // Write a test document
    await testRef.set({
      message: "🔥 Firebase connection successful",
      timestamp: new Date().toISOString(),
    });

    // Read the document back
    const doc = await testRef.get();

    res.status(200).json({
      status: "ok",
      firebase: doc.data(),
    });
  } catch (error) {
    console.error("❌ Firebase test error:", error);
    res.status(500).json({
      status: "error",
      message: "Firebase test failed",
      error: error.message,
    });
  }
});

// -------------------------------------------------------
// ⚙️ Redis Test Route
// -------------------------------------------------------
router.get("/redis", async (req, res) => {
  try {
    const client = redis.createClient({ url: process.env.REDIS_URL });
    await client.connect();

    const testKey = "wildstride:test";
    await client.set(testKey, "✅ Upstash Redis connection verified");
    const value = await client.get(testKey);

    await client.disconnect();

    res.status(200).json({
      status: "ok",
      redis: value,
    });
  } catch (error) {
    console.error("❌ Redis test error:", error);
    res.status(500).json({
      status: "error",
      message: "Redis test failed",
      error: error.message,
    });
  }
});

export default router;
