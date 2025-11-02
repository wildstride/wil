// -------------------------------------------------------
// 👤 Wildstride Profile Controller
// -------------------------------------------------------

import * as profileService from "./profile.service.js";
import response from "../../utils/response.js";
import logger from "../../utils/logger.js";

/**
 * 🔹 GET /api/profile
 * Retrieves the current authenticated user's profile.
 */
export async function getProfile(req, res, next) {
  try {
    const userId = req.user?.userId;

    if (!userId) return response.error(res, "Unauthorized", 401);

    const profile = await profileService.getProfile(userId);

    if (!profile)
      return response.error(res, "Profile not found", 404);

    logger.info(`👤 Profile fetched for user ${userId}`);
    return response.success(res, {
      message: "Profile fetched successfully",
      profile,
    });
  } catch (err) {
    logger.error("❌ getProfile failed:", err.message);
    next(err);
  }
}

/**
 * 🔹 PUT /api/profile
 * Updates the authenticated user's profile.
 * Body may include: { bio, interests, location, languages, photoUrl, socialLinks }
 */
export async function updateProfile(req, res, next) {
  try {
    const userId = req.user?.userId;
    if (!userId) return response.error(res, "Unauthorized", 401);

    const allowedFields = [
      "bio",
      "interests",
      "location",
      "languages",
      "photoUrl",
      "socialLinks",
    ];

    // Filter request body to avoid unwanted field updates
    const updates = Object.keys(req.body)
      .filter((key) => allowedFields.includes(key))
      .reduce((obj, key) => {
        obj[key] = req.body[key];
        return obj;
      }, {});

    if (Object.keys(updates).length === 0)
      return response.error(res, "No valid fields to update", 400);

    const profile = await profileService.updateProfile(userId, updates);

    logger.info(`✅ Profile updated for user ${userId}`);
    return response.success(res, {
      message: "Profile updated successfully",
      profile,
    });
  } catch (err) {
    logger.error("❌ updateProfile failed:", err.message);
    next(err);
  }
}

/**
 * 🔹 GET /api/profile/:id
 * Public profile endpoint — view another user's profile.
 */
export async function getPublicProfile(req, res, next) {
  try {
    const { id } = req.params;
    const profile = await profileService.getPublicProfile(id);

    if (!profile)
      return response.error(res, "User not found", 404);

    return response.success(res, {
      message: "Public profile fetched successfully",
      profile,
    });
  } catch (err) {
    logger.error("❌ getPublicProfile failed:", err.message);
    next(err);
  }
}
