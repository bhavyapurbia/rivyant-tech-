import { z } from 'zod';

export const createTaskSchema = z.object({
  title: z.string().trim().min(2, 'Task title is required.').max(200),
  description: z.string().trim().max(3000).optional().or(z.literal('')),
  project: z.string().min(1, 'Project is required.'),
  assignedMember: z.string().optional().nullable().or(z.literal('')),
  assignedLeader: z.string().optional().nullable().or(z.literal('')),
  dueDate: z.string().optional().nullable().or(z.literal('')),
  priority: z.enum(['Low', 'Medium', 'High', 'Urgent']).default('Medium'),
  status: z.enum(['Todo', 'In Progress', 'Review', 'Completed']).default('Todo'),
});

export const updateTaskSchema = createTaskSchema.partial();
