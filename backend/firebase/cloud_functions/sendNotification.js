// Helper to send FCM notifications to device or topic
import admin from '../../config/firebaseAdmin.js';

export default async function sendNotification(req, res) {
  // Expects: { token, topic, title, body, data }
  const { token, topic, title, body, data } = req.body;
  const message = {
    notification: { title, body },
    data: data || {},
  };
  try {
    let response;
    if (token) {
      response = await admin.messaging().sendToDevice(token, message);
    } else if (topic) {
      response = await admin.messaging().sendToTopic(topic, message);
    } else {
      throw new Error('Missing token or topic');
    }
    res.status(200).json({ success: true, response });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
}