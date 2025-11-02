// -------------------------------------------------------
// 🔐 Wildstride Authentication Controller
// -------------------------------------------------------

import * as authService from "./auth.service.js";
import response from "../../utils/response.js";
import jwtUtil from "../../utils/jwt.js";
import prisma from "../../config/db.js"; // ✅ Add this line
import pythonBridge from "../../services/pythonBridge.js"; // ✅ For AI sync

/**
 * POST /api/auth/login
 * Body: { idToken }
 * Verifies Firebase token, syncs user, issues JWT + refresh token.
 */
export async function login(req, res, next) {
  try {
    const { idToken } = req.body;
    if (!idToken) return response.error(res, "Missing Firebase ID token");

    // 🔹 Verify Firebase token
    const decoded = await authService.verifyFirebaseToken(idToken);

    // 🔹 Sync user profile (create/update in DB)
    const user = await authService.syncUserProfile(decoded.uid);

    // 🔹 Generate tokens
    const { accessToken, refreshToken } = authService.issueJwtPair(user);

    // 🔹 Sync to AI backend (optional, async)
    pythonBridge.post("/api/auth/ai/register", { userId: user.id, email: user.email }).catch(console.error);

    return response.success(res, {
      message: "Login successful",
      user,
      accessToken,
      refreshToken,
    });
  } catch (err) {
    console.error("❌ Login Error:", err.message);
    return response.error(res, "Invalid Firebase token or login failed", 401);
  }
}

/**
 * POST /api/auth/refresh
 * Body: { refreshToken }
 * Issues new JWT if refresh token is valid.
 */
export async function refresh(req, res, next) {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) return response.error(res, "Missing refresh token");

    const payload = jwtUtil.verifyRefreshToken(refreshToken);

    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
    });
    if (!user) return response.error(res, "User not found", 404);

    // 🔹 Issue new access token
    const accessToken = authService.issueJwt(user);

    return response.success(res, {
      message: "Token refreshed successfully",
      accessToken,
    });
  } catch (err) {
    console.error("❌ Refresh Error:", err.message);
    return response.error(res, "Invalid or expired refresh token", 403);
  }
}

/**
 * POST /api/auth/logout
 * Body: { refreshToken }
 * Invalidates session (optional for mobile logout)
 */
export async function logout(req, res) {
  try {
    const { refreshToken } = req.body;
    if (refreshToken) jwtUtil.invalidateRefreshToken(refreshToken); // implement optional blacklist
    return response.success(res, { message: "User logged out successfully" });
  } catch (err) {
    console.error("❌ Logout Error:", err.message);
    return response.error(res, "Logout failed");
  }
}

/**
 * GET /api/auth/validate
 * Verifies access token (used for auto-login check)
 */
export async function validateToken(req, res) {
  try {
    const user = req.user;
    return response.success(res, { valid: true, user });
  } catch (err) {
    return response.error(res, "Invalid token", 401);
  }
}
