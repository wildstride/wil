// -------------------------------------------------------
// 🌍 Wildstride Trip Controller
// -------------------------------------------------------

import * as tripService from "./trip.service.js";
import response from "../../utils/response.js";
import logger from "../../utils/logger.js";
import pythonBridge from "../../services/pythonBridge.js";

/**
 * 🔹 POST /api/trip
 * Body: { title, destination, startDate, endDate, maxParticipants, description, visibility }
 * Creates a new trip and optionally triggers AI recommendations.
 */
export async function createTrip(req, res, next) {
  try {
    const userId = req.user?.userId;
    if (!userId) return response.error(res, "Unauthorized", 401);

    const {
      title,
      destination,
      startDate,
      endDate,
      maxParticipants = 10,
      description = "",
      visibility = "public", // can be 'public' or 'private'
    } = req.body;

    if (!title || !destination || !startDate)
      return response.error(res, "Missing required fields", 400);

    // ✅ Create the trip
    const trip = await tripService.createTrip({
      title,
      destination,
      startDate,
      endDate,
      maxParticipants,
      description,
      visibility,
      createdById: userId,
    });

    // 🤖 Trigger AI trip-matching engine (non-blocking)
    pythonBridge
      .post("/api/trip/sync", {
        tripId: trip.id,
        title,
        destination,
        startDate,
        userId,
      })
      .then(() => logger.info(`AI trip sync triggered for trip ${trip.id}`))
      .catch((err) =>
        logger.warn(`AI trip sync failed for trip ${trip.id}: ${err.message}`)
      );

    return response.success(res, {
      message: "Trip created successfully",
      trip,
    });
  } catch (err) {
    logger.error("❌ createTrip failed:", err.message);
    next(err);
  }
}

/**
 * 🔹 POST /api/trip/:id/join
 * Adds a user to a trip as a participant.
 */
export async function joinTrip(req, res, next) {
  try {
    const userId = req.user?.userId;
    const { id: tripId } = req.params;

    if (!userId) return response.error(res, "Unauthorized", 401);
    if (!tripId) return response.error(res, "Missing trip ID", 400);

    const participant = await tripService.joinTrip(tripId, userId);

    return response.success(res, {
      message: "Joined trip successfully",
      participant,
    });
  } catch (err) {
    logger.error("❌ joinTrip failed:", err.message);
    next(err);
  }
}

/**
 * 🔹 GET /api/trip/:id
 * Returns trip details + participant list.
 */
export async function getTripById(req, res, next) {
  try {
    const { id } = req.params;
    if (!id) return response.error(res, "Missing trip ID", 400);

    const trip = await tripService.getTripById(id);
    if (!trip) return response.error(res, "Trip not found", 404);

    return response.success(res, trip);
  } catch (err) {
    logger.error("❌ getTripById failed:", err.message);
    next(err);
  }
}

/**
 * 🔹 GET /api/trip
 * Fetch all trips (with optional filtering).
 */
export async function getTrips(req, res, next) {
  try {
    const { visibility = "public" } = req.query;
    const trips = await tripService.getTrips(visibility);
    return response.success(res, { count: trips.length, trips });
  } catch (err) {
    logger.error("❌ getTrips failed:", err.message);
    next(err);
  }
}
