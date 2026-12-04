import { Router } from 'express';
import {
  createMilestone,
  createProject,
  createProjectUpdate,
  deleteMilestone,
  deleteProject,
  getMilestones,
  getProjectById,
  getProjects,
  getProjectUpdates,
  publishProject,
  requestProjectCompletion,
  toggleUpdatePublicApproval,
  triggerProjectExpiryCheck,
  updateMilestone,
  updateProject,
} from '../controllers/projectController';
import { authenticate, authorize, requireApproved } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import {
  createMilestoneSchema,
  createProjectSchema,
  createProjectUpdateSchema,
  publishProjectSchema,
  updateProjectSchema,
} from '../validators/projectValidators';

const router = Router();

router.use(authenticate, requireApproved, authorize('admin', 'leader'));

router.get('/', getProjects);
router.post('/check-expiries', triggerProjectExpiryCheck);
router.post('/', authorize('admin', 'leader'), validateBody(createProjectSchema), createProject);
router.get('/:id', getProjectById);
router.patch('/:id', validateBody(updateProjectSchema), updateProject);
router.delete('/:id', authorize('admin'), deleteProject);

router.patch('/:id/publish', authorize('admin'), validateBody(publishProjectSchema), publishProject);
router.post('/:id/request-completion', requestProjectCompletion);

// Milestones
router.get('/:id/milestones', getMilestones);
router.post('/:id/milestones', validateBody(createMilestoneSchema), createMilestone);
router.patch('/:id/milestones/:milestoneId', validateBody(createMilestoneSchema.partial()), updateMilestone);
router.delete('/:id/milestones/:milestoneId', deleteMilestone);

// Updates
router.get('/:id/updates', getProjectUpdates);
router.post('/:id/updates', validateBody(createProjectUpdateSchema), createProjectUpdate);
router.patch('/:id/updates/:updateId/approve-public', authorize('admin'), toggleUpdatePublicApproval);

export default router;
