// Entry point: registers all functions
import { onRequest } from 'firebase-functions/v2/https';
import { onDocumentCreated, onSchedule } from 'firebase-functions/v2/firestore';
import sendNotification from './sendNotification.js';
import triggerOnNewMessage from './triggerOnNewMessage.js';
import triggerOnNewTrip from './triggerOnNewTrip.js';
import cleanupOldTrips from './cleanupOldTrips.js';

// HTTPS callable for sending notifications
export const sendNotificationFn = onRequest(sendNotification);

// Firestore triggers
export const onNewMessage = onDocumentCreated('messages/{id}', triggerOnNewMessage);
export const onNewTrip = onDocumentCreated('trips/{id}', triggerOnNewTrip);

// Scheduled cleanup (runs weekly)
export const cleanupTrips = onSchedule('every sunday 03:00', cleanupOldTrips);