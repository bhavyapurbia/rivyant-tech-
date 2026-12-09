import { Router } from 'express';
import {
  getPublicHomeData,
  getPublicPlans,
  getPublicProjectBySlug,
  getPublicProjects,
  getPublicServices,
  getPublicSettings,
  getPublicSitemapXml,
  getPublicTeam,
  getPublicTestimonials,
  submitContactInquiry,
} from '../controllers/publicController';
import { publicFormRateLimiter } from '../middleware/rateLimiter';
import { validateBody } from '../middleware/validate';
import { contactInquirySchema } from '../validators/publicValidators';

const router = Router();

router.get('/home', getPublicHomeData);
router.get('/sitemap.xml', getPublicSitemapXml);
router.get('/settings', getPublicSettings);
router.get('/services', getPublicServices);
router.get('/plans', getPublicPlans);
router.get('/team', getPublicTeam);
router.get('/testimonials', getPublicTestimonials);
router.get('/projects', getPublicProjects);
router.get('/projects/:slug', getPublicProjectBySlug);
router.post('/contact', publicFormRateLimiter, validateBody(contactInquirySchema), submitContactInquiry);

export default router;
