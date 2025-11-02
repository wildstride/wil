// -------------------------------------------------------
// 🌱 Wildstride Database Seed Script (Prisma)
// -------------------------------------------------------

import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  console.log('🚀 Starting Wildstride database seeding...');

  // -------------------------------------------------------
  // 👤 Create sample users
  // -------------------------------------------------------
  const users = await prisma.user.createMany({
    data: [
      {
        firebaseUid: 'uid_user1',
        name: 'Ava Thompson',
        email: 'ava@example.com',
        photoUrl: 'https://i.pravatar.cc/150?img=1',
        interests: ['hiking', 'photography', 'camping'],
        location: 'Seattle, WA',
        latitude: 47.6062,
        longitude: -122.3321,
      },
      {
        firebaseUid: 'uid_user2',
        name: 'Liam Chen',
        email: 'liam@example.com',
        photoUrl: 'https://i.pravatar.cc/150?img=2',
        interests: ['cycling', 'travel', 'music'],
        location: 'San Francisco, CA',
        latitude: 37.7749,
        longitude: -122.4194,
      },
      {
        firebaseUid: 'uid_user3',
        name: 'Sophia Patel',
        email: 'sophia@example.com',
        photoUrl: 'https://i.pravatar.cc/150?img=3',
        interests: ['running', 'adventure', 'yoga'],
        location: 'Denver, CO',
        latitude: 39.7392,
        longitude: -104.9903,
      },
    ],
    skipDuplicates: true,
  });

  console.log(`✅ Seeded ${users.count} users`);

  // -------------------------------------------------------
  // 🧭 Create sample buddies
  // -------------------------------------------------------
  const allUsers = await prisma.user.findMany();
  for (const user of allUsers) {
    await prisma.buddy.upsert({
      where: { userId: user.id },
      update: {},
      create: {
        userId: user.id,
        preferences: { outdoorLevel: 'intermediate', groupSize: 'small' },
        radiusKm: 25,
        activeTrips: 0,
      },
    });
  }
  console.log('✅ Seeded buddies');

  // -------------------------------------------------------
  // 🏞️ Create sample trips
  // -------------------------------------------------------
  const trip1 = await prisma.trip.create({
    data: {
      title: 'Yosemite Hiking Adventure',
      description: 'A weekend trip exploring Yosemite National Park trails.',
      destination: 'Yosemite, CA',
      latitude: 37.8651,
      longitude: -119.5383,
      startDate: new Date('2025-11-15T09:00:00Z'),
      endDate: new Date('2025-11-17T18:00:00Z'),
      createdById: allUsers[0].id,
    },
  });

  const trip2 = await prisma.trip.create({
    data: {
      title: 'Rocky Mountain Trail Expedition',
      description: 'Challenging 3-day trek in Colorado’s beautiful Rockies.',
      destination: 'Rocky Mountain, CO',
      latitude: 40.3428,
      longitude: -105.6836,
      startDate: new Date('2025-12-05T09:00:00Z'),
      endDate: new Date('2025-12-08T18:00:00Z'),
      createdById: allUsers[2].id,
    },
  });

  console.log('✅ Seeded 2 trips');

  // -------------------------------------------------------
  // 👥 Trip Participants
  // -------------------------------------------------------
  await prisma.tripParticipant.createMany({
    data: [
      { tripId: trip1.id, userId: allUsers[0].id, role: 'organizer' },
      { tripId: trip1.id, userId: allUsers[1].id },
      { tripId: trip2.id, userId: allUsers[2].id, role: 'organizer' },
    ],
  });
  console.log('✅ Added participants');

  // -------------------------------------------------------
  // 💬 Messages
  // -------------------------------------------------------
  await prisma.message.createMany({
    data: [
      {
        tripId: trip1.id,
        senderId: allUsers[0].id,
        content: 'Hey team! Don’t forget to pack water filters 💧',
        type: 'text',
      },
      {
        tripId: trip1.id,
        senderId: allUsers[1].id,
        content: 'Got it! Also bringing extra snacks 🍫',
        type: 'text',
      },
      {
        tripId: trip2.id,
        senderId: allUsers[2].id,
        content: 'Excited to conquer the Rockies!',
        type: 'text',
      },
    ],
  });
  console.log('✅ Seeded messages');

  // -------------------------------------------------------
  // 🔔 Notifications
  // -------------------------------------------------------
  await prisma.notification.createMany({
    data: [
      {
        userId: allUsers[1].id,
        title: 'Trip Invitation',
        body: 'You’ve been added to Yosemite Hiking Adventure!',
        type: 'trip',
      },
      {
        userId: allUsers[2].id,
        title: 'Buddy Recommendation',
        body: 'New potential buddies found near your location.',
        type: 'buddy',
      },
    ],
  });
  console.log('✅ Seeded notifications');

  console.log('🎉 Wildstride database seed complete!');
}

// -------------------------------------------------------
// Run the seeding process
// -------------------------------------------------------
main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
