import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const PRODUCTION_FRONTEND_ORIGINS = [
  'https://rivyant.com',
  'https://www.rivyant.com',
  'https://rivyant-tech-frontend.vercel.app',
];

const parseCorsOrigins = (raw?: string): string[] => {
  const configured = raw
    ? raw
        .split(',')
        .map((item) => item.trim().replace(/\/+$/, ''))
        .filter(Boolean)
    : ['http://localhost:5173'];

  return Array.from(new Set([...configured, ...PRODUCTION_FRONTEND_ORIGINS]));
};

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  isProd: process.env.NODE_ENV === 'production',
  port: Number(process.env.PORT || 5000),
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  corsOrigins: parseCorsOrigins(process.env.CORS_ORIGINS || process.env.CLIENT_URL),
  mongoUri: process.env.MONGODB_URI || '',
  useInMemoryDb: process.env.USE_IN_MEMORY_DB === 'true',
  jwtSecret:
    process.env.JWT_SECRET ||
    (process.env.NODE_ENV === 'production'
      ? ''
      : 'rivyant-dev-only-secret-change-before-production-deployment'),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  cookieName: process.env.COOKIE_NAME || 'rivyant_token',
  cookieSecure: process.env.COOKIE_SECURE === 'true' || process.env.NODE_ENV === 'production',
  cookieSameSite: (process.env.COOKIE_SAME_SITE as 'lax' | 'strict' | 'none') || 'lax',
  storageDriver: process.env.STORAGE_DRIVER || 'mongodb',
  serveStaticFrontend: process.env.SERVE_STATIC_FRONTEND === 'true',
  maxFileSizeMb: Number(process.env.MAX_FILE_SIZE_MB || 10),
  uploadDir: path.resolve(process.cwd(), process.env.UPLOAD_DIR || 'uploads'),
  smtpHost: process.env.SMTP_HOST || '',
  smtpPort: Number(process.env.SMTP_PORT || 587),
  smtpSecure: process.env.SMTP_SECURE === 'true',
  smtpUser: process.env.SMTP_USER || '',
  smtpPass: process.env.SMTP_PASS || '',
  smtpFrom: process.env.SMTP_FROM || '"Rivyant" <no-reply@rivyant.com>',
  adminNotificationEmail: process.env.ADMIN_NOTIFICATION_EMAIL || '',
};

export const validateRuntimeEnv = (): void => {
  if (env.isProd && (!env.jwtSecret || env.jwtSecret.length < 32)) {
    throw new Error('JWT_SECRET must be set to at least 32 characters in production.');
  }
  if (!env.useInMemoryDb && !env.mongoUri) {
    throw new Error('MONGODB_URI is required unless USE_IN_MEMORY_DB=true in development.');
  }
};
