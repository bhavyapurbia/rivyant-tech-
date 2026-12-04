import { connectDatabase, disconnectDatabase } from '../config/db';
import { env } from '../config/env';
import { seedDevelopmentData } from './seedData';

const run = async (): Promise<void> => {
  if (env.isProd) {
    console.error('Refusing to run development seed script in production mode.');
    process.exit(1);
  }

  await connectDatabase();
  const result = await seedDevelopmentData();
  console.log('Development seed completed successfully:');
  console.log(`- Admin: ${result.admin.email}`);
  console.log(`- Approved Leaders: ${result.leader1.email}, ${result.leader2.email}`);
  console.log(`- Pending Leader: ${result.pendingLeader.email}`);
  await disconnectDatabase();
};

run().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
