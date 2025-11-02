// Firestore trigger: on new trip, notify matched buddies
import admin from '../../config/firebaseAdmin.js';

export default async function triggerOnNewTrip(event) {
  const tripDoc = event.data.data();
  const { destination, id, createdById } = tripDoc;

  // Find matched buddies (example: query by interest/location)
  const buddiesSnap = await admin.firestore().collection('buddies')
    .where('interests', 'array-contains', destination)
    .get();

  for (const buddy of buddiesSnap.docs) {
    const userId = buddy.data().userId;
    if (userId === createdById) continue;
    const userRef = admin.firestore().collection('users').doc(userId);
    const userSnap = await userRef.get();
    const fcmToken = userSnap.data()?.fcmToken;
    if (fcmToken) {
      await admin.messaging().sendToDevice(fcmToken, {
        notification: {
          title: 'New Trip',
          body: `New trip to ${destination}`
        },
        data: { tripId: id }
      });
    }
  }
}