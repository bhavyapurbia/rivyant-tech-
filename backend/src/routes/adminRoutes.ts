import { Router } from 'express';
import {
  approveLeader,
  createClient,
  createPlan,
  createService,
  createTeamUser,
  createTestimonial,
  deleteClient,
  deleteInquiry,
  deletePlan,
  deleteService,
  deleteTestimonial,
  deleteUserByAdmin,
  getActivityLogs,
  getAdminDashboard,
  getClientById,
  getClients,
  getInquiries,
  getLeaderDetails,
  getLeaders,
  getPlansAdmin,
  getServicesAdmin,
  getSettingsAdmin,
  getTestimonialsAdmin,
  getUsers,
  globalSearch,
  reactivateLeader,
  rejectLeader,
  suspendLeader,
  updateClient,
  updateInquiry,
  updatePlan,
  updateService,
  updateSettingsAdmin,
  updateTestimonial,
  updateUserByAdmin,
} from '../controllers/adminController';
import { authenticate, authorize } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import {
  clientSchema,
  createMemberSchema,
  pricingPlanSchema,
  serviceSchema,
  settingsSchema,
  testimonialSchema,
  updateInquirySchema,
  updateUserAdminSchema,
} from '../validators/adminValidators';

const router = Router();

router.use(authenticate, authorize('admin'));

router.get('/dashboard', getAdminDashboard);
router.get('/search', globalSearch);
router.get('/activity-logs', getActivityLogs);

// Users & Leaders
router.get('/users', getUsers);
router.post('/users', validateBody(createMemberSchema), createTeamUser);
router.patch('/users/:id', validateBody(updateUserAdminSchema), updateUserByAdmin);
router.delete('/users/:id', deleteUserByAdmin);

router.get('/leaders', getLeaders);
router.get('/leaders/:id', getLeaderDetails);
router.patch('/leaders/:id/approve', approveLeader);
router.patch('/leaders/:id/reject', rejectLeader);
router.patch('/leaders/:id/suspend', suspendLeader);
router.patch('/leaders/:id/reactivate', reactivateLeader);

// Clients
router.get('/clients', getClients);
router.get('/clients/:id', getClientById);
router.post('/clients', validateBody(clientSchema), createClient);
router.patch('/clients/:id', validateBody(clientSchema.partial()), updateClient);
router.delete('/clients/:id', deleteClient);

// Inquiries
router.get('/inquiries', getInquiries);
router.patch('/inquiries/:id', validateBody(updateInquirySchema), updateInquiry);
router.delete('/inquiries/:id', deleteInquiry);

// Services
router.get('/services', getServicesAdmin);
router.post('/services', validateBody(serviceSchema), createService);
router.patch('/services/:id', validateBody(serviceSchema.partial()), updateService);
router.delete('/services/:id', deleteService);

// Plans
router.get('/plans', getPlansAdmin);
router.post('/plans', validateBody(pricingPlanSchema), createPlan);
router.patch('/plans/:id', validateBody(pricingPlanSchema.partial()), updatePlan);
router.delete('/plans/:id', deletePlan);

// Testimonials
router.get('/testimonials', getTestimonialsAdmin);
router.post('/testimonials', validateBody(testimonialSchema), createTestimonial);
router.patch('/testimonials/:id', validateBody(testimonialSchema.partial()), updateTestimonial);
router.delete('/testimonials/:id', deleteTestimonial);

// Settings
router.get('/settings', getSettingsAdmin);
router.patch('/settings', validateBody(settingsSchema), updateSettingsAdmin);

export default router;
