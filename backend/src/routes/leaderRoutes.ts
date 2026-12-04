import { Router } from 'express';
import {
  createLeaderMember,
  deleteLeaderMember,
  getLeaderDashboard,
  getLeaderFiles,
  getLeaderMilestones,
  getLeaderTeamMembers,
  getLeaderUpdates,
  updateLeaderMember,
} from '../controllers/leaderController';
import { globalSearch } from '../controllers/adminController';
import { authenticate, authorize } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import { createMemberSchema, updateUserAdminSchema } from '../validators/adminValidators';

const router = Router();

router.use(authenticate, authorize('leader'));

router.get('/dashboard', getLeaderDashboard);
router.get('/search', globalSearch);
router.get('/team', getLeaderTeamMembers);
router.post('/team', validateBody(createMemberSchema), createLeaderMember);
router.patch('/team/:memberId', validateBody(updateUserAdminSchema), updateLeaderMember);
router.delete('/team/:memberId', deleteLeaderMember);
router.get('/milestones', getLeaderMilestones);
router.get('/updates', getLeaderUpdates);
router.get('/files', getLeaderFiles);

export default router;
