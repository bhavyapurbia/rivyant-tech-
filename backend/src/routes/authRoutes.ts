import { Router } from 'express';
import {
  changePassword,
  getMe,
  login,
  logout,
  registerLeader,
  updateProfile,
} from '../controllers/authController';
import { authenticate } from '../middleware/auth';
import { authRateLimiter } from '../middleware/rateLimiter';
import { validateBody } from '../middleware/validate';
import {
  changePasswordSchema,
  loginSchema,
  registerLeaderSchema,
  updateProfileSchema,
} from '../validators/authValidators';

const router = Router();

router.post('/register-leader', authRateLimiter, validateBody(registerLeaderSchema), registerLeader);
router.post('/login', authRateLimiter, validateBody(loginSchema), login);
router.post('/logout', logout);
router.get('/me', authenticate, getMe);
router.patch('/profile', authenticate, validateBody(updateProfileSchema), updateProfile);
router.patch('/change-password', authenticate, validateBody(changePasswordSchema), changePassword);

export default router;
