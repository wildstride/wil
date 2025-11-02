// -------------------------------------------------------
// 🏕️ Wildstride Trip Model (Prisma + Redis)
// -------------------------------------------------------

import prisma from "../../config/db.js";
import logger from "../../utils/logger.js";

/**
 * 🔹 Create a new trip
 */
export async function createTrip(data) {
  try {
    const trip = await prisma.trip.create({
      data,
      include: {
        createdBy: { select: { id: true, name: true, photoUrl: true } },
        participants: true,
      },
    });

    // Cache the trip for quick access
    await redisClient.setEx(`trip:${trip.id}`, 300, JSON.stringify(trip));

    return trip;
  } catch (err) {
    logger.error("❌ createTrip failed:", err.message);
    throw err;
  }
}

/**
 * 🔹 Get a trip by ID (with Redis cache)
 */
export async function getTripById(tripId) {
  try {
    const cached = await redisClient.get(`trip:${tripId}`);
    if (cached) {
      logger.info(`📦 Trip cache hit for ${tripId}`);
      return JSON.parse(cached);
    }

    const trip = await prisma.trip.findUnique({
      where: { id: tripId },
      include: {
        createdBy: { select: { id: true, name: true, photoUrl: true } },
        participants: {
          include: {
            user: { select: { id: true, name: true, photoUrl: true } },
          },
        },
      },
    });

    if (trip) {
      await redisClient.setEx(`trip:${tripId}`, 300, JSON.stringify(trip));
    }

    return trip;
  } catch (err) {
    logger.error("❌ getTripById failed:", err.message);
    throw err;
  }
}

/**
 * 🔹 Get all trips (optionally filtered by visibility)
 */
export async function getTrips(visibility = "public") {
  try {
    const trips = await prisma.trip.findMany({
      where: { visibility },
      include: {
        createdBy: { select: { id: true, name: true, photoUrl: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    return trips;
  } catch (err) {
    logger.error("❌ getTrips failed:", err.message);
    throw err;
  }
}

/**
 * 🔹 Add participant to trip
 */
export async function joinTrip(tripId, userId) {
  try {
    // Prevent duplicate join
    const existing = await prisma.tripParticipant.findFirst({
      where: { tripId, userId },
    });

    if (existing) return existing;

    const participant = await prisma.tripParticipant.create({
      data: { tripId, userId },
    });

    await redisClient.del(`trip:${tripId}`); // invalidate cache

    return participant;
  } catch (err) {
    logger.error("❌ joinTrip failed:", err.message);
    throw err;
  }
}

/**
 * 🔹 Get participants for a given trip
 */
export async function getTripParticipants(tripId) {
  try {
    const participants = await prisma.tripParticipant.findMany({
      where: { tripId },
      include: {
        user: { select: { id: true, name: true, photoUrl: true } },
      },
    });
    return participants;
  } catch (err) {
    logger.error("❌ getTripParticipants failed:", err.message);
    throw err;
  }
}

/**
 * 🔹 Delete trip (and participants)
 */
export async function deleteTrip(tripId) {
  try {
    await prisma.tripParticipant.deleteMany({ where: { tripId } });
    const trip = await prisma.trip.delete({ where: { id: tripId } });
    await redisClient.del(`trip:${tripId}`);
    return trip;
  } catch (err) {
    logger.error("❌ deleteTrip failed:", err.message);
    throw err;
  }
}
