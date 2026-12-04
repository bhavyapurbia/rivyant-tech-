import { Router } from 'express';
import { createTask, deleteTask, getTasks, updateTask } from '../controllers/taskController';
import { authenticate, authorize, requireApproved } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import { createTaskSchema, updateTaskSchema } from '../validators/taskValidators';

const router = Router();

router.use(authenticate, requireApproved, authorize('admin', 'leader'));

router.get('/', getTasks);
router.post('/', validateBody(createTaskSchema), createTask);
router.patch('/:id', validateBody(updateTaskSchema), updateTask);
router.delete('/:id', deleteTask);

export default router;
