// -------------------------------------------------------
// 🏕️ Wildstride Trip Service
// -------------------------------------------------------

import * as tripModel from "./trip.model.js";
import prisma from "../../config/db.js";
import pythonBridge from "../../services/pythonBridge.js";
import logger from "../../utils/logger.js";

/**
 * 🔹 Create a new trip
 */
export async function createTrip(data) {
  try {
    // Basic validation
    if (!data.title || !data.destination || !data.startDate)
      throw new Error("Missing required fields: title, destination, startDate");

    const trip = await tripModel.createTrip(data);

    // Invalidate cached list
    await redisClient.del("trips:public");

    // 🤖 Trigger AI sync (non-blocking)
    pythonBridge
      .post("/api/trip/sync", {
        tripId: trip.id,
        userId: data.createdById,
        destination: data.destination,
      })
      .then(() => logger.info(`AI sync triggered for trip ${trip.id}`))
      .catch((err) => logger.warn(`AI sync failed for trip ${trip.id}: ${err.message}`));

    return trip;
  } catch (err) {
    logger.error("❌ createTrip failed:", err.message);
    throw new Error("Failed to create trip");
  }
}

/**
 * 🔹 Get single trip by ID
 */
export async function getTripById(tripId) {
  try {
    return await tripModel.getTripById(tripId);
  } catch (err) {
    logger.error("❌ getTripById failed:", err.message);
    throw new Error("Failed to get trip");
  }
}

/**
 * 🔹 Get all trips (public/private)
 */
export async function getTrips(visibility = "public") {
  try {
    // Try cache first
    const cacheKey = `trips:${visibility}`;
    const cached = await redisClient.get(cacheKey);
    if (cached) {
      logger.info(`📦 Trip list cache hit for ${visibility}`);
      return JSON.parse(cached);
    }

    const trips = await tripModel.getTrips(visibility);

    // Cache for 5 min
    await redisClient.setEx(cacheKey, 300, JSON.stringify(trips));

    return trips;
  } catch (err) {
    logger.error("❌ getTrips failed:", err.message);
    throw new Error("Failed to get trips");
  }
}

/**
 * 🔹 Update a trip
 */
export async function updateTrip(id, data) {
  try {
    const trip = await tripModel.getTripById(id);
    if (!trip) throw new Error("Trip not found");

    const updated = await prisma.trip.update({
      where: { id },
      data,
    });

    await redisClient.del(`trip:${id}`);
    await redisClient.del("trips:public");

    return updated;
  } catch (err) {
    logger.error("❌ updateTrip failed:", err.message);
    throw new Error("Failed to update trip");
  }
}

/**
 * 🔹 Delete a trip
 */
export async function deleteTrip(id) {
  try {
    await tripModel.deleteTrip(id);
    await redisClient.del(`trip:${id}`);
    await redisClient.del("trips:public");
    return { success: true };
  } catch (err) {
    logger.error("❌ deleteTrip failed:", err.message);
    throw new Error("Failed to delete trip");
  }
}

/**
 * 🔹 Join trip (with safety checks)
 */
export async function joinTrip(tripId, userId, role = "member") {
  try {
    const trip = await tripModel.getTripById(tripId);
    if (!trip) throw new Error("Trip not found");

    // Check participant limit
    const count = await prisma.tripParticipant.count({ where: { tripId } });
    if (trip.maxParticipants && count >= trip.maxParticipants)
      throw new Error("Trip is full");

    // Prevent duplicate join
    const existing = await prisma.tripParticipant.findFirst({
      where: { tripId, userId },
    });
    if (existing) return existing;

    const participant = await prisma.tripParticipant.create({
      data: { tripId, userId, role },
    });

    await redisClient.del(`trip:${tripId}`);

    // AI update for group learning
    pythonBridge
      .post("/api/trip/join", { tripId, userId })
      .catch((err) =>
        logger.warn(`AI trip join sync failed for ${tripId}: ${err.message}`)
      );

    return participant;
  } catch (err) {
    logger.error("❌ joinTrip failed:", err.message);
    throw new Error(err.message || "Failed to join trip");
  }
}

/**
 * 🔹 Leave trip
 */
export async function leaveTrip(tripId, userId) {
  try {
    await prisma.tripParticipant.deleteMany({ where: { tripId, userId } });
    await redisClient.del(`trip:${tripId}`);

    return { message: "Left trip successfully" };
  } catch (err) {
    logger.error("❌ leaveTrip failed:", err.message);
    throw new Error("Failed to leave trip");
  }
}
