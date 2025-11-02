// -------------------------------------------------------
// 🔐 JWT Utility for Wildstride Backend
// -------------------------------------------------------

import jwt from "jsonwebtoken";
import logger from "./logger.js";

const JWT_SECRET = process.env.JWT_SECRET || "supersecretkey";
const ACCESS_EXPIRY = process.env.JWT_EXPIRY || "7d";
const REFRESH_EXPIRY = process.env.JWT_REFRESH_EXPIRY || "30d";

/**
 * Generate an access token
 * @param {Object} payload - Data to encode (e.g. { userId, firebaseUid })
 * @param {string} [expiresIn] - Optional expiry override (default 7d)
 */
export function generateToken(payload, expiresIn = ACCESS_EXPIRY) {
  try {
    return jwt.sign(payload, JWT_SECRET, { expiresIn });
  } catch (err) {
    logger.error("❌ JWT generation failed:", err);
    throw new Error("Token generation failed");
  }
}

/**
 * Verify access token
 * @param {string} token
 * @returns {Object} decoded payload
 */
export function verifyToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (err) {
    if (err.name === "TokenExpiredError") {
      logger.warn("⚠️ JWT token expired");
      throw new Error("Token expired");
    }
    logger.error("❌ JWT verification failed:", err.message);
    throw new Error("Invalid token");
  }
}

/**
 * Generate refresh token
 * @param {Object} payload
 * @param {string} [expiresIn] - Optional expiry override (default 30d)
 */
export function generateRefreshToken(payload, expiresIn = REFRESH_EXPIRY) {
  try {
    return jwt.sign(payload, JWT_SECRET, { expiresIn });
  } catch (err) {
    logger.error("❌ Refresh token generation failed:", err);
    throw new Error("Refresh token generation failed");
  }
}

/**
 * Verify refresh token
 * @param {string} token
 * @returns {Object} decoded payload
 */
export function verifyRefreshToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (err) {
    if (err.name === "TokenExpiredError") {
      logger.warn("⚠️ Refresh token expired");
      throw new Error("Refresh token expired");
    }
    logger.error("❌ Refresh token verification failed:", err.message);
    throw new Error("Invalid refresh token");
  }
}

export default {
  generateToken,
  verifyToken,
  generateRefreshToken,
  verifyRefreshToken,
};
