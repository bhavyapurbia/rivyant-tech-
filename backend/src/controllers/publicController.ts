import { Request, Response } from 'express';
import { env } from '../config/env';
import { Service } from '../models/Service';
import { PricingPlan } from '../models/PricingPlan';
import { Testimonial } from '../models/Testimonial';
import { User } from '../models/User';
import { Project } from '../models/Project';
import { ProjectUpdate } from '../models/ProjectUpdate';
import { ProjectFile } from '../models/ProjectFile';
import { ContactInquiry } from '../models/ContactInquiry';
import { SiteSettings } from '../models/SiteSettings';
import { ApiError, asyncHandler } from '../utils/apiError';
import { notifyAllAdmins } from '../services/notificationService';
import { recordActivity } from '../services/auditService';
import { escapeHtml } from '../utils/security';

const formatPublicProjectSummary = (project: any) => ({
  _id: project._id,
  slug: project.slug,
  title: project.publicConfig?.publicTitle || project.name,
  description: project.publicConfig?.publicDescription || project.description,
  thumbnail: project.publicConfig?.thumbnail || project.images?.[0] || '',
  category: project.category,
  technologies: project.technologies || [],
  status: project.status,
  completionDate: project.actualCompletionDate || project.expectedCompletionDate || null,
  liveUrl: project.publicConfig?.liveUrl || project.hosting?.productionUrl || '',
  githubUrl: project.publicConfig?.publicGithubUrl || '',
  clientName: project.publicConfig?.showClientName
    ? project.publicConfig?.publicClientName || project.clientName
    : undefined,
  progress: project.publicConfig?.showProgress ? project.progress : undefined,
  publishedAt: project.publicConfig?.publishedAt || project.updatedAt,
});

export const getPublicHomeData = asyncHandler(async (_req: Request, res: Response) => {
  const [settings, services, plans, testimonials, team, projects] = await Promise.all([
    SiteSettings.findOne({ singletonKey: 'nexorvy_main' }).select(
      '-updatedBy -emailNotificationsEnabled -notifyOnNewInquiry -notifyOnLeaderRegistration -defaultProjectVisibility'
    ),
    Service.find({ isActive: true }).sort({ order: 1, createdAt: 1 }),
    PricingPlan.find({ isActive: true }).sort({ order: 1, createdAt: 1 }),
    Testimonial.find({ isApproved: true }).sort({ order: 1, createdAt: -1 }),
    User.find({ accountStatus: 'approved', showOnPublicTeam: true })
      .select('name publicTitle teamOrder specialization experience bio profileImage skills linkedinUrl portfolioUrl role')
      .sort({ teamOrder: 1, role: 1, createdAt: 1 }),
    Project.find({
      publicVisibility: 'public',
      'publicConfig.isPublished': true,
      isArchived: false,
    })
      .sort({ 'publicConfig.publishedAt': -1, updatedAt: -1 })
      .limit(6),
  ]);

  res.json({
    success: true,
    data: {
      settings,
      services,
      plans,
      testimonials,
      team,
      featuredProjects: projects.map(formatPublicProjectSummary),
    },
  });
});

export const getPublicSettings = asyncHandler(async (_req: Request, res: Response) => {
  const settings = await SiteSettings.findOne({ singletonKey: 'nexorvy_main' }).select(
    '-updatedBy -emailNotificationsEnabled -notifyOnNewInquiry -notifyOnLeaderRegistration -defaultProjectVisibility'
  );
  res.json({ success: true, data: { settings } });
});

export const getPublicServices = asyncHandler(async (_req: Request, res: Response) => {
  const services = await Service.find({ isActive: true }).sort({ order: 1, createdAt: 1 });
  res.json({ success: true, data: { services } });
});

export const getPublicPlans = asyncHandler(async (_req: Request, res: Response) => {
  const plans = await PricingPlan.find({ isActive: true }).sort({ order: 1, createdAt: 1 });
  res.json({ success: true, data: { plans } });
});

export const getPublicTeam = asyncHandler(async (_req: Request, res: Response) => {
  const team = await User.find({ accountStatus: 'approved', showOnPublicTeam: true })
    .select('name publicTitle teamOrder specialization experience bio profileImage skills linkedinUrl portfolioUrl role')
    .sort({ teamOrder: 1, role: 1, createdAt: 1 });
  res.json({ success: true, data: { team } });
});

export const getPublicTestimonials = asyncHandler(async (_req: Request, res: Response) => {
  const testimonials = await Testimonial.find({ isApproved: true }).sort({ order: 1, createdAt: -1 });
  res.json({ success: true, data: { testimonials } });
});

export const getPublicProjects = asyncHandler(async (req: Request, res: Response) => {
  const { category, search } = req.query;
  const query: Record<string, any> = {
    publicVisibility: 'public',
    'publicConfig.isPublished': true,
    isArchived: false,
  };

  if (typeof category === 'string' && category.trim() && category !== 'All') {
    query.category = category.trim();
  }

  if (search && typeof search === 'string' && search.trim()) {
    const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    query.$or = [
      { name: regex },
      { 'publicConfig.publicTitle': regex },
      { 'publicConfig.publicDescription': regex },
      { description: regex },
      { technologies: regex },
    ];
  }

  const projects = await Project.find(query).sort({ 'publicConfig.publishedAt': -1, updatedAt: -1 });

  res.json({
    success: true,
    data: {
      projects: projects.map(formatPublicProjectSummary),
    },
  });
});

export const getPublicProjectBySlug = asyncHandler(async (req: Request, res: Response) => {
  const slug = String(req.params.slug || '');
  const project = await Project.findOne({
    slug: slug.toLowerCase(),
    publicVisibility: 'public',
    'publicConfig.isPublished': true,
    isArchived: false,
  }).populate('leader', 'name publicTitle specialization profileImage');

  if (!project) {
    throw new ApiError(404, 'Public project not found.');
  }

  // Only explicitly approved public updates and public files are returned
  const [publicUpdates, publicFiles] = await Promise.all([
    ProjectUpdate.find({ project: project._id, isApprovedForPublic: true })
      .select('title description progressPercentage currentStatus images updateDate')
      .sort({ updateDate: -1 }),
    ProjectFile.find({ project: project._id, isPublic: true })
      .select('originalName url mimeType size category createdAt')
      .sort({ createdAt: -1 }),
  ]);

  const leaderData =
    project.publicConfig?.showLeader && project.leader
      ? {
          name: (project.leader as any).name,
          title: (project.leader as any).publicTitle || (project.leader as any).specialization || 'Team Leader',
          profileImage: (project.leader as any).profileImage || '',
        }
      : undefined;

  res.json({
    success: true,
    data: {
      project: {
        ...formatPublicProjectSummary(project),
        galleryImages: project.publicConfig?.galleryImages?.length
          ? project.publicConfig.galleryImages
          : project.images || [],
        caseStudy: project.publicConfig?.caseStudy || '',
        teamCredits: project.publicConfig?.publicTeamCredits || [],
        leader: leaderData,
        updates: publicUpdates,
        files: publicFiles,
      },
    },
  });
});

export const submitContactInquiry = asyncHandler(async (req: Request, res: Response) => {
  const { name, email, phone, company, serviceInterestedIn, budgetRange, message } = req.body;

  const inquiry = await ContactInquiry.create({
    name,
    email,
    phone: phone || '',
    company: company || '',
    serviceInterestedIn,
    budgetRange: budgetRange || '',
    message,
    status: 'New',
  });

  await recordActivity({
    action: 'INQUIRY_RECEIVED',
    entityType: 'Inquiry',
    entityId: inquiry._id,
    summary: `New contact inquiry from ${name} (${serviceInterestedIn})`,
  });

  await notifyAllAdmins(
    'new_inquiry',
    'New Client Inquiry',
    `${name}${company ? ` (${company})` : ''} inquired about ${serviceInterestedIn}.`,
    '/admin/inquiries',
    `New Rivyant Project Inquiry: ${name}`,
    `<p><strong>Name:</strong> ${escapeHtml(name)}</p>
     <p><strong>Email:</strong> ${escapeHtml(email)}</p>
     <p><strong>Company:</strong> ${escapeHtml(company || 'N/A')}</p>
     <p><strong>Service:</strong> ${escapeHtml(serviceInterestedIn)}</p>
     <p><strong>Budget:</strong> ${escapeHtml(budgetRange || 'Not specified')}</p>
     <p><strong>Message:</strong><br/>${escapeHtml(message)}</p>`
  );

  res.status(201).json({
    success: true,
    message: 'Thank you for reaching out! Our team has received your inquiry and will respond shortly.',
    data: { inquiryId: inquiry._id },
  });
});

export const getPublicSitemapXml = asyncHandler(async (_req: Request, res: Response) => {
  const configuredClient = (env.clientUrl || '').trim().replace(/\/+$/, '');
  const baseUrl = (
    process.env.SITE_PUBLIC_URL ||
    (configuredClient &&
    !configuredClient.includes('localhost') &&
    !configuredClient.includes('rivyant-tech-frontend.vercel.app')
      ? configuredClient
      : 'https://rivyant.com')
  ).replace(/\/+$/, '');
  const publishedProjects = await Project.find({
    publicVisibility: 'public',
    'publicConfig.isPublished': true,
    isArchived: false,
  })
    .select('slug updatedAt')
    .sort({ updatedAt: -1 });

  const staticPaths = [
    { path: '/', priority: '1.0', changefreq: 'weekly' },
    { path: '/services', priority: '0.9', changefreq: 'weekly' },
    { path: '/projects', priority: '0.9', changefreq: 'weekly' },
    { path: '/team', priority: '0.8', changefreq: 'monthly' },
    { path: '/plans', priority: '0.8', changefreq: 'monthly' },
    { path: '/about', priority: '0.7', changefreq: 'monthly' },
    { path: '/contact', priority: '0.8', changefreq: 'monthly' },
    { path: '/privacy-policy', priority: '0.3', changefreq: 'yearly' },
    { path: '/terms', priority: '0.3', changefreq: 'yearly' },
  ];

  const today = new Date().toISOString().split('T')[0];

  const urls = [
    ...staticPaths.map(
      (item) => `  <url>
    <loc>${escapeHtml(`${baseUrl}${item.path}`)}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${item.changefreq}</changefreq>
    <priority>${item.priority}</priority>
  </url>`
    ),
    ...publishedProjects
      .filter((p) => Boolean(p.slug))
      .map((p) => {
        const lastmod = p.updatedAt ? new Date(p.updatedAt).toISOString().split('T')[0] : today;
        return `  <url>
    <loc>${escapeHtml(`${baseUrl}/projects/${encodeURIComponent(p.slug)}`)}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
  </url>`;
      }),
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`;

  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=3600');
  res.send(xml);
});
