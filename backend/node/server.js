// -------------------------------------------------------
// 🌍 Wildstride Node Backend (Main Server)
// -------------------------------------------------------

import dotenv from "dotenv";
dotenv.config(); // ✅ Must be loaded first!

import express from "express";
import http from "http";
import { Server as SocketIO } from "socket.io";
import cors from "cors";
import redis from "redis";
import logger from "./utils/logger.js";
import errorHandler from "./utils/errorHandler.js";
import response from "./utils/response.js";

import testRoutes from "./modules/test/test.routes.js";
import authRoutes from "./modules/auth/auth.routes.js";
import buddyRoutes from "./modules/buddy_finder/buddy.routes.js";
import tripRoutes from "./modules/buddy_finder/trip.routes.js";
import chatRoutes from "./modules/chat/chat.routes.js";
import profileRoutes from "./modules/profile/profile.routes.js";
import notificationRoutes from "./modules/notifications/notification.routes.js";
import aiRoutes from "./modules/ai/ai.routes.js"; // ✅ NEW

import buddySocket from "./modules/buddy_finder/buddy.socket.js";
import chatSocket from "./modules/chat/chat.socket.js";
import "./config/firebaseAdmin.js"; // ✅ Firebase Admin auto-initializes once

// -------------------------------------------------------
// 🚀 Express + Socket.IO setup
// -------------------------------------------------------

const app = express();
const server = http.createServer(app);
const io = new SocketIO(server, { cors: { origin: "*" } });

// -------------------------------------------------------
// ⚙️ Redis Connection (Upstash Cloud)
// -------------------------------------------------------

let redisClient;

const initRedis = async () => {
  try {
    redisClient = redis.createClient({
      url: process.env.REDIS_URL,
      socket: {
        reconnectStrategy: (retries) => Math.min(retries * 100, 3000), // retry every 100–3000ms
      },
    });

    redisClient.on("connect", () => console.log("✅ Redis connected successfully"));
    redisClient.on("reconnecting", () => console.log("♻️ Redis reconnecting..."));
    redisClient.on("end", () => console.log("🔌 Redis connection closed"));
    redisClient.on("error", (err) => console.error("❌ Redis Client Error:", err));

    await redisClient.connect();
  } catch (err) {
    console.error("❌ Redis connection failed:", err.message);
  }
};

// -------------------------------------------------------
// 🧩 Middleware
// -------------------------------------------------------

app.use(cors());
app.use(express.json());
app.use("/api/ai", aiRoutes);

// -------------------------------------------------------
// 🌐 REST API Routes
// -------------------------------------------------------

app.use("/api/test", testRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/buddy", buddyRoutes);
app.use("/api/trip", tripRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/notifications", notificationRoutes);

// ✅ Health Check
app.get("/api/health", (req, res) =>
  response.success(res, {
    status: "ok",
    message: "Wildstride Node backend running successfully",
    timestamp: new Date().toISOString(),
  })
);

// Global Error Handler
app.use(errorHandler);

// -------------------------------------------------------
// ⚡ Socket.IO Setup
// -------------------------------------------------------

io.on("connection", (socket) => {
  logger.info(`⚡ Socket connected: ${socket.id}`);
  buddySocket(io, socket, redisClient);
  chatSocket(io, socket, redisClient);

  socket.on("disconnect", () => {
    logger.info(`⚡ Socket disconnected: ${socket.id}`);
  });
});

// -------------------------------------------------------
// 🏁 Server Start + Graceful Shutdown
// -------------------------------------------------------

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  console.log("🚀 Starting Wildstride backend...");
  await initRedis(); // Wait for Redis before starting

  server.listen(PORT, () => {
    console.log(`✅ Wildstride backend running at: http://localhost:${PORT}`);
  });

  // Graceful shutdown
  process.on("SIGINT", async () => {
    console.log("\n🛑 Shutting down server...");
    if (redisClient) await redisClient.disconnect();
    server.close(() => console.log("✅ Server stopped gracefully"));
    process.exit(0);
  });
};

startServer();
