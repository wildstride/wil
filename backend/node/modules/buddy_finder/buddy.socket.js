// modules/buddy_finder/buddy.socket.js
/**
 * Handles real-time trip updates, presence, and buddy events.
 * Socket events:
 * - 'joinTripRoom': Join trip:<id> namespace
 * - 'leaveTripRoom': Leave trip:<id>
 * - 'tripUpdate': Emit trip changes
 */
export default function(io, socket, redisClient) {
  socket.on('joinTripRoom', ({ tripId }) => {
    socket.join(`trip:${tripId}`);
    redisClient.sAdd(`trip:${tripId}:users`, socket.id);
    io.to(`trip:${tripId}`).emit('presenceUpdate', { userId: socket.id, action: 'joined' });
  });

  socket.on('leaveTripRoom', ({ tripId }) => {
    socket.leave(`trip:${tripId}`);
    redisClient.sRem(`trip:${tripId}:users`, socket.id);
    io.to(`trip:${tripId}`).emit('presenceUpdate', { userId: socket.id, action: 'left' });
  });

  // ...other trip/buddy events...
}