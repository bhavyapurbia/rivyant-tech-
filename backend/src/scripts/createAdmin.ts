import { connectDatabase, disconnectDatabase } from '../config/db';
import { initializeCleanDatabase } from './initializeCleanDb';

const run = async (): Promise<void> => {
  const name = process.env.INITIAL_ADMIN_NAME || process.argv[2] || 'Rivyant Admin';
  const email = (process.env.INITIAL_ADMIN_EMAIL || process.argv[3] || '').toLowerCase().trim();
  const password = process.env.INITIAL_ADMIN_PASSWORD || process.argv[4] || '';

  if (!email || !password || password.length < 8) {
    console.error(
      'Error: Provide INITIAL_ADMIN_EMAIL and INITIAL_ADMIN_PASSWORD (min 8 chars) via .env or CLI args.'
    );
    process.exit(1);
  }

  await connectDatabase();
  const result = await initializeCleanDatabase({ name, email, password });

  if (result.createdAdmin) {
    console.log(`Main Admin account created successfully for ${result.email}`);
  } else {
    console.log(`Admin user with email ${result.email} already exists.`);
  }

  await disconnectDatabase();
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
