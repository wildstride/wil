// Subscribe/unsubscribe users to topics (trip rooms, global updates)
import admin from '../../config/firebaseAdmin.js';

/**
 * Subscribe user to a topic
 */
export async function subscribeToTopic(fcmToken, topic) {
  await admin.messaging().subscribeToTopic(fcmToken, topic);
}

/**
 * Unsubscribe user from a topic
 */
export async function unsubscribeFromTopic(fcmToken, topic) {
  await admin.messaging().unsubscribeFromTopic(fcmToken, topic);
}