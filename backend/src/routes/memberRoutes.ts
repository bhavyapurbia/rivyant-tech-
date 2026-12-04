import { Router } from 'express';
import { getMemberOverview, updateMemberTaskStatus } from '../controllers/memberController';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

router.use(authenticate, authorize('member'));

router.get('/overview', getMemberOverview);
router.patch('/tasks/:id/status', updateMemberTaskStatus);

export default router;
