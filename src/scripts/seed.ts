import { dbClient } from '../lib/db-client';
import dotenv from 'dotenv';
import path from 'path';

// Load environment variables
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const usersToSeed = [
  {
    email: 'ops@demo.com',
    password: 'ops123',
    role: 'OPS' as const,
    name: 'Operations Manager',
  },
  {
    email: 'finance@demo.com',
    password: 'fin123',
    role: 'FINANCE' as const,
    name: 'Finance Approver',
  },
];

async function seed() {
  try {
    console.log('Seeding user database...');
    const isMock = await dbClient.isUsingMock();
    console.log(`Target database mode: ${isMock ? 'In-Memory (Resilient fallback)' : 'MongoDB Atlas (Live Mongoose)'}`);

    await dbClient.users.seedUsers(usersToSeed);
    console.log('✔ Seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
}

seed();
