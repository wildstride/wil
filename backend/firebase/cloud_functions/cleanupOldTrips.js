// Scheduled function: archive/delete expired trips weekly
import admin from '../../config/firebaseAdmin.js';

export default async function cleanupOldTrips(context) {
  const now = new Date();
  const tripsRef = admin.firestore().collection('trips');
  const expiredTrips = await tripsRef.where('endDate', '<', now).get();

  for (const trip of expiredTrips.docs) {
    // Archive or delete
    await trip.ref.delete();
    // Optionally, notify participants
    const participants = trip.data().participants || [];
    for (const userId of participants) {
      const userRef = admin.firestore().collection('users').doc(userId);
      const userSnap = await userRef.get();
      const fcmToken = userSnap.data()?.fcmToken;
      if (fcmToken) {
        await admin.messaging().sendToDevice(fcmToken, {
          notification: {
            title: 'Trip Ended',
            body: `Trip to ${trip.data().destination} has ended`
          },
          data: { tripId: trip.id }
        });
      }
    }
  }
}