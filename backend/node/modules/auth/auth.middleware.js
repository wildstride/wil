// -------------------------------------------------------
// 🔐 Wildstride Auth Middleware
// -------------------------------------------------------

import jwtUtil from "../../utils/jwt.js";
import response from "../../utils/response.js";
import pythonBridge from "../../services/pythonBridge.js"; // optional AI integration

/**
 * Middleware to verify JWT access token.
 * Supports "Bearer <token>" and gracefully handles expiration.
 */
export async function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization;

    // 🔹 Validate header presence
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return response.error(res, "Missing or invalid Authorization header", 401);
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwtUtil.verifyToken(token);

    // 🔹 Attach decoded user to request
    req.user = decoded;

    // 🔹 (Optional) AI security check - detect suspicious API use
    if (decoded?.userId) {
      pythonBridge
        .post("/api/auth/ai/security-check", {
          userId: decoded.userId,
          endpoint: req.originalUrl,
          timestamp: new Date().toISOString(),
        })
        .catch(() => {}); // silent async background check
    }

    return next();
  } catch (err) {
    console.error("❌ JWT Verification Error:", err.message);

    if (err.name === "TokenExpiredError") {
      return response.error(res, "Token expired. Please refresh your session.", 401);
    }

    return response.error(res, "Invalid or unauthorized token", 401);
  }
}

/**
 * Optional middleware: allows anonymous access but decodes token if present.
 * Useful for routes like public feeds, optional personalization, etc.
 */
export function optionalAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith("Bearer ")) {
    try {
      const token = authHeader.split(" ")[1];
      req.user = jwtUtil.verifyToken(token);
    } catch {
      req.user = null; // invalid token ignored silently
    }
  }
  next();
}
