// -------------------------------------------------------
// 👤 Wildstride User Model Wrapper (Prisma)
// -------------------------------------------------------

import prisma from "../../config/db.js";

/**
 * 🔹 Find a user by Firebase UID
 */
export async function findByFirebaseUid(uid) {
  return prisma.user.findUnique({
    where: { firebaseUid: uid },
  });
}

/**
 * 🔹 Find a user by internal ID
 */
export async function findById(id) {
  return prisma.user.findUnique({
    where: { id },
  });
}

/**
 * 🔹 Create or update user based on Firebase token payload
 */
export async function upsertUser(firebaseUser) {
  const { uid, email, displayName, photoURL } = firebaseUser;

  const user = await prisma.user.upsert({
    where: { firebaseUid: uid },
    update: {
      email,
      displayName,
      photoURL,
      lastLoginAt: new Date(),
    },
    create: {
      firebaseUid: uid,
      email,
      displayName,
      photoURL,
      createdAt: new Date(),
      lastLoginAt: new Date(),
    },
  });

  return user;
}

/**
 * 🔹 Update user profile data
 */
export async function updateProfile(userId, data) {
  return prisma.user.update({
    where: { id: userId },
    data,
  });
}

/**
 * 🔹 Soft delete (mark as inactive)
 */
export async function deactivateUser(userId) {
  return prisma.user.update({
    where: { id: userId },
    data: { isActive: false },
  });
}

/**
 * 🔹 Get all users (for admin or AI analytics)
 */
export async function getAllUsers(limit = 100) {
  return prisma.user.findMany({
    take: limit,
    orderBy: { createdAt: "desc" },
  });
}
