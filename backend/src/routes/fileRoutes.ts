import { Router } from 'express';
import {
  deleteProjectFile,
  downloadPrivateFile,
  getProjectFiles,
  servePublicMedia,
  uploadProjectFile,
  uploadPublicImage,
} from '../controllers/fileController';
import { authenticate, authorize, requireApproved } from '../middleware/auth';
import { publicFormRateLimiter } from '../middleware/rateLimiter';
import { documentUpload, imageUpload } from '../middleware/upload';

const router = Router();

// Public avatar/image upload (rate-limited, strict image validation) for leader registration & authenticated image uploads
router.post('/upload-image', publicFormRateLimiter, imageUpload.single('file'), uploadPublicImage);
router.get('/media/:storedName', servePublicMedia);

// Protected project file routes
router.post(
  '/project',
  authenticate,
  requireApproved,
  authorize('admin', 'leader'),
  documentUpload.single('file'),
  uploadProjectFile
);
router.get(
  '/project/:projectId',
  authenticate,
  requireApproved,
  authorize('admin', 'leader'),
  getProjectFiles
);
router.get(
  '/stored/:storedName',
  authenticate,
  requireApproved,
  authorize('admin', 'leader'),
  downloadPrivateFile
);
router.delete(
  '/:fileId',
  authenticate,
  requireApproved,
  authorize('admin', 'leader'),
  deleteProjectFile
);

export default router;
