// Firestore trigger: on new message, send FCM to trip participants
import admin from '../../config/firebaseAdmin.js';

export default async function triggerOnNewMessage(event) {
  const messageDoc = event.data.data();
  const { tripId, senderId, content } = messageDoc;

  // Fetch trip participants from Firestore or Node backend
  const tripRef = admin.firestore().collection('trips').doc(tripId);
  const tripSnap = await tripRef.get();
  const participants = tripSnap.data()?.participants || [];

  // Fetch FCM tokens for each participant (excluding sender)
  for (const userId of participants) {
    if (userId === senderId) continue;
    const userRef = admin.firestore().collection('users').doc(userId);
    const userSnap = await userRef.get();
    const fcmToken = userSnap.data()?.fcmToken;
    if (fcmToken) {
      await admin.messaging().sendToDevice(fcmToken, {
        notification: {
          title: 'New message',
          body: `New message from ${messageDoc.senderName || 'Someone'}`
        },
        data: { tripId, messageId: event.data.id }
      });
    }
  }
}