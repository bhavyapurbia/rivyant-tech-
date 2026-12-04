import dns from 'dns';
import mongoose from 'mongoose';
import { env } from './env';

let memoryServerInstance: { stop: () => Promise<boolean | void> } | null = null;

export const connectDatabase = async (customUri?: string): Promise<void> => {
  mongoose.set('strictQuery', true);

  let uri = customUri || env.mongoUri;

  if (!uri && env.useInMemoryDb && !env.isProd) {
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    const mongod = await MongoMemoryServer.create();
    memoryServerInstance = mongod;
    uri = mongod.getUri();
    console.log('[DB] Running with development in-memory MongoDB instance');
  }

  if (!uri) {
    throw new Error('MongoDB connection URI is missing. Set MONGODB_URI in your .env file.');
  }

  try {
    await mongoose.connect(uri);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    const isSrvLookupFailure =
      uri.startsWith('mongodb+srv://') &&
      (message.includes('querySrv') || message.includes('EREFUSED') || message.includes('ECONNREFUSED'));

    if (!isSrvLookupFailure) {
      throw err;
    }

    // Windows / local router DNS resolvers sometimes refuse SRV queries; retry with public DNS.
    dns.setServers(['8.8.8.8', '1.1.1.1']);
    await mongoose.connect(uri);
  }

  console.log(`[DB] Connected to MongoDB (${mongoose.connection.name})`);
};

export const disconnectDatabase = async (): Promise<void> => {
  await mongoose.disconnect();
  if (memoryServerInstance) {
    await memoryServerInstance.stop();
    memoryServerInstance = null;
  }
};
