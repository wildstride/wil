// modules/chat/chat.socket.js
import * as chatService from './chat.service.js';

/**
 * Handles real-time chat events.
 * Socket events:
 * - 'sendMessage': { tripId, content, type }
 * - 'typing': { tripId }
 * - 'readReceipt': { tripId, messageId }
 */
export default function(io, socket, redisClient) {
  socket.on('sendMessage', async ({ tripId, content, type }) => {
    // Save message to DB
    const message = await chatService.saveMessage({
      tripId,
      senderId: socket.id, // Replace with userId from JWT/session
      content,
      type
    });
    io.to(`trip:${tripId}`).emit('newMessage', message);
  });

  socket.on('typing', ({ tripId }) => {
    socket.to(`trip:${tripId}`).emit('typing', { userId: socket.id });
  });

  socket.on('readReceipt', ({ tripId, messageId }) => {
    socket.to(`trip:${tripId}`).emit('readReceipt', { userId: socket.id, messageId });
  });

  // ...other chat events...
}