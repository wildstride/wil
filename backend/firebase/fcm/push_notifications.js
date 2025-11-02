// Reusable FCM wrapper using tokens from Node backend or Firestore
import admin from '../../config/firebaseAdmin.js';

/**
 * Send push notification to a user by FCM token
 */
export async function sendPushToUser(userId, title, body, data = {}) {
  // Fetch FCM token from Firestore
  const userRef = admin.firestore().collection('users').doc(userId);
  const userSnap = await userRef.get();
  const fcmToken = userSnap.data()?.fcmToken;
  if (!fcmToken) throw new Error('No FCM token for user');
  await admin.messaging().sendToDevice(fcmToken, {
    notification: { title, body },
    data
  });
}

/**
 * Send push notification to a topic
 */
export async function sendPushToTopic(topic, title, body, data = {}) {
  await admin.messaging().sendToTopic(topic, {
    notification: { title, body },
    data
  });
}