import app from './app';
import { connectDatabase, disconnectDatabase } from './config/db';
import { env, validateRuntimeEnv } from './config/env';

const startServer = async (): Promise<void> => {
  try {
    validateRuntimeEnv();
    await connectDatabase();

    const { syncAllCollectionsAndIndexes } = await import('./scripts/syncDatabaseSchema');
    await syncAllCollectionsAndIndexes();

    if (env.useInMemoryDb && !env.isProd) {
      const { initializeCleanDatabase } = await import('./scripts/initializeCleanDb');
      await initializeCleanDatabase();
      console.log('[Server] Initialized clean database (Main Admin + Services + Settings, zero dummy data)');
    } else {
      const { initializeCleanDatabase } = await import('./scripts/initializeCleanDb');
      const initResult = await initializeCleanDatabase();
      if (initResult.createdAdmin) {
        console.log('[Server] Initialized clean Atlas/MongoDB database (Main Admin + Services + Settings)');
      }
    }

    const { scanExpiryAlerts } = await import('./services/expiryNotificationService');
    await scanExpiryAlerts();
    const expiryTimer = setInterval(() => {
      scanExpiryAlerts().catch((err) => console.error('[Expiry Check Error]', err));
    }, 6 * 60 * 60 * 1000);

    const server = app.listen(env.port, () => {
      console.log(`[Server] Rivyant API running on port ${env.port} (${env.nodeEnv})`);
    });

    const shutdown = async (signal: string) => {
      console.log(`[Server] Received ${signal}. Closing gracefully...`);
      clearInterval(expiryTimer);
      server.close(async () => {
        await disconnectDatabase();
        process.exit(0);
      });
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
  } catch (err) {
    console.error('[Server Startup Error]', err);
    process.exit(1);
  }
};

startServer();
