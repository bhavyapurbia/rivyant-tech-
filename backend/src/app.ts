import express from 'express';
import fs from 'fs';
import path from 'path';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import { env } from './config/env';
import { ensureUploadDirs } from './utils/storage';
import { apiRateLimiter, publicFormRateLimiter } from './middleware/rateLimiter';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';
import { validateBody } from './middleware/validate';
import { contactInquirySchema } from './validators/publicValidators';
import { submitContactInquiry } from './controllers/publicController';
import { sanitizeRequestMiddleware } from './utils/security';

import authRoutes from './routes/authRoutes';
import publicRoutes from './routes/publicRoutes';
import adminRoutes from './routes/adminRoutes';
import leaderRoutes from './routes/leaderRoutes';
import memberRoutes from './routes/memberRoutes';
import projectRoutes from './routes/projectRoutes';
import taskRoutes from './routes/taskRoutes';
import fileRoutes from './routes/fileRoutes';
import notificationRoutes from './routes/notificationRoutes';
import { servePublicMedia } from './controllers/fileController';

ensureUploadDirs();

const app = express();

app.disable('x-powered-by');
app.set('trust proxy', 1);

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    contentSecurityPolicy: {
      directives: {
        ...helmet.contentSecurityPolicy.getDefaultDirectives(),
        'frame-src': ["'self'", 'https://maps.google.com', 'https://www.google.com'],
        'img-src': ["'self'", 'data:', 'blob:', 'https:'],
      },
    },
  })
);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || env.corsOrigins.includes(origin)) {
        callback(null, true);
        return;
      }
      callback(new Error(`Origin ${origin} is not allowed by CORS policy.`));
    },
    credentials: true,
  })
);

app.use(compression());
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));
app.use(cookieParser());
app.use(sanitizeRequestMiddleware);

if (env.nodeEnv !== 'test') {
  app.use(morgan('dev'));
}

// Serve public uploads from local disk if present, with MongoDB MediaAsset fallback for live deployments
app.use('/uploads/public', express.static(path.join(env.uploadDir, 'public')));
app.get('/uploads/public/:storedName', servePublicMedia);

app.use('/api', apiRateLimiter);

app.get('/api/health', (_req, res) => {
  res.json({
    success: true,
    service: 'rivyant-api',
    environment: env.nodeEnv,
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/public', publicRoutes);
app.post('/api/contact', publicFormRateLimiter, validateBody(contactInquirySchema), submitContactInquiry);
app.use('/api/admin', adminRoutes);
app.use('/api/leader', leaderRoutes);
app.use('/api/member', memberRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/files', fileRoutes);
app.use('/api/notifications', notificationRoutes);

if (env.serveStaticFrontend) {
  const distDir = path.resolve(process.cwd(), '../frontend/dist');
  if (fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get(/^(?!\/api\/|\/uploads\/).*/, (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }
} else {
  app.get('/', (_req, res) => {
    res.json({
      success: true,
      service: 'rivyant-api',
      status: 'running',
      health: '/api/health',
    });
  });
}

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
