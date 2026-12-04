import bcrypt from 'bcryptjs';
import { User } from '../models/User';
import { Client } from '../models/Client';
import { Project } from '../models/Project';
import { Task } from '../models/Task';
import { Milestone } from '../models/Milestone';
import { ProjectUpdate } from '../models/ProjectUpdate';
import { Service } from '../models/Service';
import { PricingPlan } from '../models/PricingPlan';
import { Testimonial } from '../models/Testimonial';
import { ContactInquiry } from '../models/ContactInquiry';
import { SiteSettings } from '../models/SiteSettings';
import { Notification } from '../models/Notification';
import { ActivityLog } from '../models/ActivityLog';

export const seedDevelopmentData = async () => {
  await Promise.all([
    User.deleteMany({}),
    Client.deleteMany({}),
    Project.deleteMany({}),
    Task.deleteMany({}),
    Milestone.deleteMany({}),
    ProjectUpdate.deleteMany({}),
    Service.deleteMany({}),
    PricingPlan.deleteMany({}),
    Testimonial.deleteMany({}),
    ContactInquiry.deleteMany({}),
    SiteSettings.deleteMany({}),
    Notification.deleteMany({}),
    ActivityLog.deleteMany({}),
  ]);

  const adminEmail = (process.env.INITIAL_ADMIN_EMAIL || 'admin@rivyant.com').toLowerCase();
  const adminPassword = process.env.INITIAL_ADMIN_PASSWORD || 'RivyantAdmin123!';
  const demoLeaderPassword = await bcrypt.hash('LeaderPass123!', 12);
  const adminHash = await bcrypt.hash(adminPassword, 12);

  const admin = await User.create({
    name: process.env.INITIAL_ADMIN_NAME || 'Aarav Mehta',
    email: adminEmail,
    passwordHash: adminHash,
    role: 'admin',
    accountStatus: 'approved',
    phone: '+1 (555) 201-4400',
    specialization: 'Chief Technology Officer',
    experience: '10+ years',
    bio: 'Leads engineering strategy, client architecture, and delivery quality across Rivyant.',
    skills: ['System Architecture', 'Cloud Infrastructure', 'TypeScript', 'Product Strategy'],
    showOnPublicTeam: true,
    publicTitle: 'Founder & CTO',
  });

  const [leader1, leader2, pendingLeader, member1, member2] = await User.create([
    {
      name: 'Elena Rostova',
      email: 'elena.rostova@rivyant.com',
      passwordHash: demoLeaderPassword,
      role: 'leader',
      accountStatus: 'approved',
      phone: '+1 (555) 340-8811',
      specialization: 'Full-Stack Web Applications',
      experience: '7 years',
      bio: 'Specializes in scalable SaaS platforms, distributed APIs, and responsive React architectures.',
      skills: ['React', 'TypeScript', 'Node.js', 'MongoDB', 'AWS'],
      linkedinUrl: 'https://linkedin.com',
      githubUrl: 'https://github.com',
      showOnPublicTeam: true,
      publicTitle: 'Lead Full-Stack Architect',
    },
    {
      name: 'Marcus Vance',
      email: 'marcus.vance@rivyant.com',
      passwordHash: demoLeaderPassword,
      role: 'leader',
      accountStatus: 'approved',
      phone: '+1 (555) 488-9023',
      specialization: 'E-Commerce & UI/UX Engineering',
      experience: '6 years',
      bio: 'Focused on high-conversion digital storefronts, design systems, and edge performance.',
      skills: ['Next.js', 'Tailwind CSS', 'PostgreSQL', 'Figma', 'Stripe'],
      linkedinUrl: 'https://linkedin.com',
      githubUrl: 'https://github.com',
      showOnPublicTeam: true,
      publicTitle: 'Head of Product & UI/UX',
    },
    {
      name: 'Priya Nair',
      email: 'priya.pending@rivyant.com',
      passwordHash: demoLeaderPassword,
      role: 'leader',
      accountStatus: 'pending',
      phone: '+1 (555) 612-3319',
      specialization: 'Mobile & Cross-Platform Apps',
      experience: '5 years',
      bio: 'Mobile engineering lead experienced with React Native, offline-first sync, and fintech apps.',
      skills: ['React Native', 'TypeScript', 'GraphQL', 'Firebase'],
      linkedinUrl: 'https://linkedin.com',
      githubUrl: 'https://github.com',
      showOnPublicTeam: false,
    },
    {
      name: 'Daniel Kim',
      email: 'daniel.kim@rivyant.com',
      passwordHash: demoLeaderPassword,
      role: 'member',
      accountStatus: 'approved',
      specialization: 'Frontend Engineer',
      experience: '4 years',
      bio: 'Builds accessible component libraries and high-craft interactive interfaces.',
      skills: ['React', 'TypeScript', 'Tailwind CSS', 'Accessibility'],
      showOnPublicTeam: true,
      publicTitle: 'Senior Frontend Engineer',
    },
    {
      name: 'Sofia Alvarez',
      email: 'sofia.alvarez@rivyant.com',
      passwordHash: demoLeaderPassword,
      role: 'member',
      accountStatus: 'approved',
      specialization: 'Backend & DevOps Engineer',
      experience: '5 years',
      bio: 'Designs resilient microservices, database schemas, and CI/CD deployment pipelines.',
      skills: ['Node.js', 'Express', 'MongoDB', 'Docker', 'Redis'],
      showOnPublicTeam: true,
      publicTitle: 'Backend & Cloud Engineer',
    },
  ]);

  await SiteSettings.create({
    singletonKey: 'nexorvy_main',
    companyName: 'Rivyant',
    tagline: 'Modern Web, Software & Digital Product Engineering',
    contactEmail: 'rivyanttech@gmail.com',
    contactPhone: '+91 9660277327',
    whatsappNumber: '+91 9660277327',
    address: 'Udaipur, Rajasthan, India',
    defaultTheme: 'light',
    defaultProjectVisibility: 'private',
    updatedBy: admin._id,
  });

  const servicesData = [
    {
      title: 'Website Development',
      slug: 'website-development',
      shortDescription:
        'Fast, responsive, SEO-ready corporate and marketing websites engineered for clarity and conversion.',
      fullDescription:
        'We craft modern websites built with clean semantic markup, responsive layouts, and rapid page loads.',
      iconName: 'Globe',
      features: ['Custom Responsive Design', 'SEO & Core Web Vitals', 'CMS Integration', 'Analytics Ready'],
      order: 1,
      isActive: true,
    },
    {
      title: 'Full-Stack Web Applications',
      slug: 'full-stack-web-applications',
      shortDescription:
        'End-to-end SaaS platforms, client portals, and internal dashboards with secure authentication and real-time workflows.',
      iconName: 'Layers',
      features: ['React & TypeScript Frontends', 'Scalable REST/GraphQL APIs', 'Role-Based Access Control'],
      order: 2,
      isActive: true,
    },
    {
      title: 'E-Commerce Solutions',
      slug: 'e-commerce-solutions',
      shortDescription:
        'High-converting online storefronts with inventory management, secure checkout, and order tracking.',
      iconName: 'ShoppingBag',
      features: ['Custom Storefronts', 'Payment Gateway Integration', 'Inventory & Order Dashboards'],
      order: 3,
      isActive: true,
    },
    {
      title: 'UI/UX Design',
      slug: 'ui-ux-design',
      shortDescription:
        'Human-centered product design, wireframing, and reusable design systems that simplify complex workflows.',
      iconName: 'Palette',
      features: ['Interactive Prototypes', 'Design Systems', 'Usability Audits', 'Accessibility First'],
      order: 4,
      isActive: true,
    },
    {
      title: 'Mobile Applications',
      slug: 'mobile-applications',
      shortDescription:
        'Cross-platform iOS and Android applications delivering smooth native-grade performance.',
      iconName: 'Smartphone',
      features: ['iOS & Android Delivery', 'Push Notifications', 'Offline Sync', 'App Store Readiness'],
      order: 5,
      isActive: true,
    },
    {
      title: 'Custom Software Development',
      slug: 'custom-software-development',
      shortDescription:
        'Tailored business software engineered around your exact operational requirements and compliance rules.',
      iconName: 'Cpu',
      features: ['Workflow Automation', 'Legacy Modernization', 'Third-Party Integrations'],
      order: 6,
      isActive: true,
    },
    {
      title: 'Backend & API Development',
      slug: 'backend-api-development',
      shortDescription:
        'Resilient server architectures, database modeling, and documented APIs built for security and scale.',
      iconName: 'Server',
      features: ['Node.js & MongoDB/SQL', 'JWT & OAuth Security', 'Rate Limiting & Caching'],
      order: 7,
      isActive: true,
    },
    {
      title: 'Website Maintenance',
      slug: 'website-maintenance',
      shortDescription:
        'Proactive uptime monitoring, security patching, backups, and iterative feature enhancements.',
      iconName: 'ShieldCheck',
      features: ['24/7 Uptime Monitoring', 'Security Updates', 'Performance Optimization'],
      order: 8,
      isActive: true,
    },
    {
      title: 'Digital Consulting',
      slug: 'digital-consulting',
      shortDescription:
        'Technical architecture reviews, product roadmapping, and cloud modernization guidance.',
      iconName: 'Compass',
      features: ['Architecture Audits', 'Technology Selection', 'Delivery Roadmaps'],
      order: 9,
      isActive: true,
    },
  ];
  await Service.insertMany(servicesData);

  await PricingPlan.insertMany([
    {
      name: 'Starter',
      subtitle: 'For individuals and small businesses launching online.',
      priceLabel: '$1,499',
      billingCycle: 'Starting price',
      description: 'Ideal for clean company websites, landing pages, and brand presence.',
      features: [
        'Up to 5 custom responsive pages',
        'Clean Light & Dark theme support',
        'Contact form & lead notifications',
        'On-page SEO & speed optimization',
        '30 days post-launch support',
      ],
      isFeatured: false,
      isActive: true,
      ctaText: 'Start with Starter',
      order: 1,
    },
    {
      name: 'Professional',
      subtitle: 'For growing businesses needing web apps or e-commerce.',
      priceLabel: '$3,999',
      billingCycle: 'Starting price',
      description: 'Complete full-stack delivery with dashboards, auth, and database workflows.',
      features: [
        'Custom React + Node.js full-stack application',
        'Admin dashboard & role-based access',
        'MongoDB database architecture',
        'Third-party API & payment integration',
        '90 days priority support & maintenance',
      ],
      isFeatured: true,
      isActive: true,
      ctaText: 'Choose Professional',
      order: 2,
    },
    {
      name: 'Enterprise',
      subtitle: 'For custom software systems & dedicated engineering teams.',
      priceLabel: 'Custom',
      billingCycle: 'Tailored scope',
      description: 'Dedicated team leader, custom SLAs, and scalable cloud architecture.',
      features: [
        'Dedicated Team Leader & engineers',
        'Multi-tenant SaaS or custom ERP software',
        'Security hardening & audit logging',
        'CI/CD pipeline & cloud infrastructure setup',
        'Long-term SLA & ongoing roadmap delivery',
      ],
      isFeatured: false,
      isActive: true,
      ctaText: 'Contact for Custom Quote',
      order: 3,
    },
  ]);

  await Testimonial.insertMany([
    {
      authorName: 'Claire Bennett',
      authorRole: 'VP of Operations',
      company: 'Veridian Logistics',
      quote:
        'Rivyant transformed our fragmented spreadsheets into a cohesive operations platform. Their delivery process was transparent from day one.',
      rating: 5,
      projectName: 'Veridian Fleet Portal',
      isApproved: true,
      order: 1,
    },
    {
      authorName: 'Rohan Kapoor',
      authorRole: 'Founder',
      company: 'Lumina Commerce',
      quote:
        'Our storefront conversion rate jumped 38% after Rivyant redesigned the checkout experience and rebuilt our backend APIs.',
      rating: 5,
      projectName: 'Lumina Commerce Platform',
      isApproved: true,
      order: 2,
    },
    {
      authorName: 'Hannah Lindqvist',
      authorRole: 'Product Director',
      company: 'Nordic HealthTech',
      quote:
        'Clean code, clear communication, and zero surprises at launch. Rivyant feels like an extension of our own engineering team.',
      rating: 5,
      projectName: 'Nordic Care Hub',
      isApproved: true,
      order: 3,
    },
  ]);

  const [client1, client2, client3] = await Client.create([
    {
      name: 'Rohan Kapoor',
      company: 'Lumina Commerce',
      email: 'rohan@luminacommerce.io',
      phone: '+1 (555) 732-1190',
      website: 'https://luminacommerce.example.com',
      status: 'Active',
      notes: 'Long-term e-commerce partner.',
      createdBy: admin._id,
    },
    {
      name: 'Claire Bennett',
      company: 'Veridian Logistics',
      email: 'claire@veridianlogistics.io',
      phone: '+1 (555) 891-4402',
      website: 'https://veridian.example.com',
      status: 'Active',
      notes: 'Requires strict internal confidentiality for fleet routes.',
      createdBy: admin._id,
    },
    {
      name: 'Hannah Lindqvist',
      company: 'Nordic HealthTech',
      email: 'hannah@nordichealth.io',
      phone: '+46 70 123 4567',
      website: 'https://nordichealth.example.com',
      status: 'Active',
      createdBy: admin._id,
    },
  ]);

  const [proj1, proj2, proj3, proj4] = await Project.create([
    {
      projectId: 'NXV-1001',
      name: 'Modern E-Commerce Platform',
      slug: 'modern-ecommerce-platform',
      description:
        'A high-performance omnichannel e-commerce platform with real-time inventory sync, headless checkout, and merchant analytics.',
      client: client1._id,
      clientName: 'Lumina Commerce',
      clientContact: 'rohan@luminacommerce.io',
      category: 'E-Commerce',
      projectType: 'Web Storefront & Merchant Portal',
      startDate: new Date('2026-06-01'),
      expectedCompletionDate: new Date('2026-09-15'),
      actualCompletionDate: new Date('2026-09-10'),
      status: 'Completed',
      priority: 'High',
      progress: 100,
      leader: leader2._id,
      teamMembers: [member1._id, member2._id],
      technologies: ['React', 'TypeScript', 'Node.js', 'MongoDB', 'Tailwind CSS', 'Stripe'],
      frontendTech: 'React + TypeScript + Tailwind',
      backendTech: 'Node.js + Express',
      databaseTech: 'MongoDB Atlas',
      hosting: {
        provider: 'Vercel & Render',
        platform: 'Managed Cloud',
        productionUrl: 'https://lumina-demo.rivyant.com',
        stagingUrl: 'https://staging-lumina.rivyant.com',
        domainName: 'luminacommerce.io',
        deploymentNotes: 'Zero-downtime rolling deploys enabled.',
      },
      repositoryUrl: 'https://github.com/rivyant/lumina-ecommerce',
      budget: '$24,000 (Confidential)',
      internalNotes: 'Client approved full public case study.',
      publicVisibility: 'public',
      publicConfig: {
        isPublished: true,
        publicTitle: 'Modern E-Commerce Platform',
        publicDescription:
          'Omnichannel storefront and real-time merchant dashboard engineered for sub-second page loads and seamless checkout.',
        caseStudy:
          'Lumina Commerce needed to replace a sluggish legacy storefront that struggled during peak seasonal sales. Rivyant designed a clean modular React storefront paired with a high-throughput Node.js and MongoDB backend, reducing checkout latency by 62% and lifting mobile conversions by 38%.',
        showClientName: true,
        publicClientName: 'Lumina Commerce',
        showProgress: false,
        showLeader: true,
        publicTeamCredits: ['Marcus Vance (Lead)', 'Daniel Kim (Frontend)', 'Sofia Alvarez (Backend)'],
        liveUrl: 'https://lumina-demo.rivyant.com',
        publicGithubUrl: 'https://github.com/rivyant/lumina-ecommerce-showcase',
        publishedAt: new Date('2026-09-20'),
      },
      createdBy: admin._id,
      updatedBy: admin._id,
    },
    {
      projectId: 'NXV-1002',
      name: 'Cloud Analytics SaaS Dashboard',
      slug: 'cloud-analytics-saas-dashboard',
      description:
        'Multi-tenant SaaS telemetry and executive reporting platform with custom role-based permissions and automated exports.',
      client: client3._id,
      clientName: 'Nordic HealthTech',
      clientContact: 'hannah@nordichealth.io',
      category: 'Applications',
      projectType: 'B2B SaaS Web Application',
      startDate: new Date('2026-08-15'),
      expectedCompletionDate: new Date('2026-12-20'),
      status: 'In Progress',
      priority: 'High',
      progress: 78,
      leader: leader1._id,
      teamMembers: [member1._id, member2._id],
      technologies: ['React', 'TypeScript', 'Express', 'MongoDB', 'Redis'],
      frontendTech: 'React + Vite',
      backendTech: 'Node.js + Express',
      databaseTech: 'MongoDB Atlas',
      hosting: {
        provider: 'AWS / Render',
        platform: 'Container Service',
        productionUrl: 'https://analytics-preview.rivyant.com',
        stagingUrl: 'https://staging-analytics.rivyant.com',
        domainName: 'nordichealth-analytics.io',
      },
      budget: '$38,500 (Confidential)',
      internalNotes: 'Sprint 4 underway — telemetry chart optimizations.',
      publicVisibility: 'public',
      publicConfig: {
        isPublished: true,
        publicTitle: 'Cloud Analytics SaaS Dashboard',
        publicDescription:
          'Real-time operational analytics and multi-tenant reporting suite built for enterprise healthcare teams.',
        caseStudy:
          'We partnered with Nordic HealthTech to unify fragmented clinic KPIs into a single fast, accessible dashboard with granular role controls.',
        showClientName: true,
        publicClientName: 'Nordic HealthTech',
        showProgress: true,
        showLeader: true,
        publicTeamCredits: ['Elena Rostova (Lead)', 'Daniel Kim', 'Sofia Alvarez'],
        liveUrl: 'https://analytics-preview.rivyant.com',
        publishedAt: new Date('2026-10-15'),
      },
      createdBy: admin._id,
      updatedBy: admin._id,
    },
    {
      projectId: 'NXV-1003',
      name: 'Enterprise Design System & Corporate Web',
      slug: 'enterprise-design-system-corporate-web',
      description:
        'Complete brand refresh, Figma token library, and accessible corporate website with light and dark theme architecture.',
      client: client3._id,
      clientName: 'Nordic HealthTech',
      category: 'UI/UX',
      projectType: 'Design System & Corporate Site',
      startDate: new Date('2026-04-10'),
      expectedCompletionDate: new Date('2026-07-01'),
      actualCompletionDate: new Date('2026-06-28'),
      status: 'Completed',
      priority: 'Medium',
      progress: 100,
      leader: leader2._id,
      teamMembers: [member1._id],
      technologies: ['Figma', 'React', 'Tailwind CSS', 'TypeScript'],
      hosting: {
        provider: 'Vercel',
        platform: 'Edge Network',
        productionUrl: 'https://nordic-web-showcase.rivyant.com',
      },
      publicVisibility: 'public',
      publicConfig: {
        isPublished: true,
        publicTitle: 'Enterprise Design System & Web Platform',
        publicDescription:
          'Unified component design system and lightning-fast corporate website built for accessibility and brand trust.',
        showClientName: false,
        showProgress: false,
        showLeader: true,
        publicTeamCredits: ['Marcus Vance', 'Daniel Kim'],
        liveUrl: 'https://nordic-web-showcase.rivyant.com',
        publishedAt: new Date('2026-07-05'),
      },
      createdBy: admin._id,
      updatedBy: admin._id,
    },
    {
      projectId: 'NXV-1004',
      name: 'Veridian Internal Fleet Dispatch System',
      slug: 'veridian-internal-fleet-dispatch',
      description:
        'Private internal dispatch, route scheduling, and driver compliance software for Veridian Logistics.',
      client: client2._id,
      clientName: 'Veridian Logistics',
      clientContact: 'claire@veridianlogistics.io (Private NDA)',
      category: 'Software',
      projectType: 'Internal Operations Software',
      startDate: new Date('2026-10-01'),
      expectedCompletionDate: new Date('2027-02-01'),
      status: 'In Progress',
      priority: 'Urgent',
      progress: 45,
      leader: leader1._id,
      teamMembers: [member2._id],
      technologies: ['TypeScript', 'Node.js', 'MongoDB', 'React'],
      budget: '$52,000 (Strict NDA)',
      internalNotes: 'CONFIDENTIAL CLIENT DATA — NEVER PUBLISH PUBLICLY.',
      publicVisibility: 'private',
      publicConfig: {
        isPublished: false,
        galleryImages: [],
        showClientName: false,
        showProgress: false,
        showLeader: false,
        publicTeamCredits: [],
      },
      createdBy: admin._id,
      updatedBy: admin._id,
    },
  ]);

  await Milestone.insertMany([
    {
      project: proj2._id,
      title: 'Core Auth & Tenant Architecture',
      description: 'JWT session layer and role-based permission guards.',
      dueDate: new Date('2026-09-30'),
      status: 'Completed',
      completedAt: new Date('2026-09-28'),
      createdBy: leader1._id,
    },
    {
      project: proj2._id,
      title: 'Executive Analytics Charts',
      description: 'Responsive SVG charts for real-time telemetry.',
      dueDate: new Date('2026-11-25'),
      status: 'In Progress',
      createdBy: leader1._id,
    },
    {
      project: proj4._id,
      title: 'Dispatch Scheduling Engine',
      description: 'Automated driver route assignment workflow.',
      dueDate: new Date('2026-12-18'),
      status: 'In Progress',
      createdBy: leader1._id,
    },
  ]);

  await Task.insertMany([
    {
      title: 'Implement CSV & PDF Report Export',
      description: 'Allow workspace admins to export filtered monthly telemetry.',
      project: proj2._id,
      assignedMember: member1._id,
      assignedLeader: leader1._id,
      createdBy: leader1._id,
      dueDate: new Date('2026-12-10'),
      priority: 'High',
      status: 'In Progress',
    },
    {
      title: 'Optimize MongoDB Aggregation Indexes',
      description: 'Add compound indexes for tenant query performance.',
      project: proj2._id,
      assignedMember: member2._id,
      assignedLeader: leader1._id,
      createdBy: leader1._id,
      dueDate: new Date('2026-12-08'),
      priority: 'Medium',
      status: 'Review',
    },
    {
      title: 'Build Dispatch Map Filter Drawer',
      description: 'Filter active fleet units by region and status.',
      project: proj4._id,
      assignedMember: member1._id,
      assignedLeader: leader1._id,
      createdBy: admin._id,
      dueDate: new Date('2026-12-15'),
      priority: 'Urgent',
      status: 'Todo',
    },
    {
      title: 'Stripe Webhook Reconciliation Tests',
      description: 'Verify idempotency across order refunds and renewals.',
      project: proj1._id,
      assignedMember: member2._id,
      assignedLeader: leader2._id,
      createdBy: leader2._id,
      priority: 'High',
      status: 'Completed',
      completedAt: new Date('2026-09-05'),
    },
  ]);

  await ProjectUpdate.insertMany([
    {
      project: proj2._id,
      author: leader1._id,
      title: 'Phase 2 Telemetry APIs Live on Staging',
      description:
        'Completed all core aggregation endpoints and verified sub-80ms response times under load testing.',
      progressPercentage: 78,
      currentStatus: 'In Progress',
      isApprovedForPublic: true,
      updateDate: new Date('2026-11-18'),
    },
    {
      project: proj2._id,
      author: leader1._id,
      title: 'Internal Security Audit Notes',
      description: 'Internal pen-test checklist items scheduled before UAT sign-off.',
      progressPercentage: 75,
      currentStatus: 'In Progress',
      isApprovedForPublic: false,
      updateDate: new Date('2026-11-10'),
    },
    {
      project: proj1._id,
      author: leader2._id,
      title: 'Production Launch & Performance Benchmark',
      description: 'Launched to production with 99/100 Lighthouse performance score.',
      progressPercentage: 100,
      currentStatus: 'Completed',
      isApprovedForPublic: true,
      updateDate: new Date('2026-09-10'),
    },
  ]);

  await ContactInquiry.insertMany([
    {
      name: 'David Mercer',
      email: 'david@mercerfintech.com',
      phone: '+1 (555) 902-1143',
      company: 'Mercer FinTech',
      serviceInterestedIn: 'Full-Stack Web Applications',
      budgetRange: '$15,000 - $30,000',
      message:
        'We are looking to build a client onboarding portal and compliance dashboard in Q1. Would love to discuss scope and timeline.',
      status: 'New',
    },
    {
      name: 'Sophia Chen',
      email: 'sophia@atelierstudio.co',
      company: 'Atelier Studio',
      serviceInterestedIn: 'E-Commerce Solutions',
      budgetRange: '$5,000 - $15,000',
      message: 'Need a modern custom storefront with multi-currency checkout.',
      status: 'In Review',
    },
  ]);

  await Notification.insertMany([
    {
      recipient: admin._id,
      type: 'leader_registration',
      title: 'New Team Leader Registration',
      message: 'Priya Nair (Mobile & Cross-Platform Apps) submitted a registration awaiting approval.',
      link: '/admin/leaders',
      isRead: false,
    },
    {
      recipient: admin._id,
      type: 'new_inquiry',
      title: 'New Client Inquiry',
      message: 'David Mercer (Mercer FinTech) inquired about Full-Stack Web Applications.',
      link: '/admin/inquiries',
      isRead: false,
    },
    {
      recipient: leader1._id,
      type: 'project_assigned',
      title: 'Project Assigned',
      message: 'You are leading Cloud Analytics SaaS Dashboard (NXV-1002).',
      link: `/leader/projects/${proj2._id}`,
      isRead: false,
    },
  ]);

  await ActivityLog.insertMany([
    {
      user: admin._id,
      action: 'PROJECT_CREATED',
      entityType: 'Project',
      entityId: proj1._id.toString(),
      summary: 'Created project NXV-1001: Modern E-Commerce Platform',
    },
    {
      user: admin._id,
      action: 'PROJECT_PUBLISHED',
      entityType: 'Project',
      entityId: proj1._id.toString(),
      summary: 'Published Modern E-Commerce Platform to public showcase (/projects/modern-ecommerce-platform)',
    },
    {
      user: leader1._id,
      action: 'PROJECT_UPDATE_POSTED',
      entityType: 'Project',
      entityId: proj2._id.toString(),
      summary: 'Posted update "Phase 2 Telemetry APIs Live on Staging" on Cloud Analytics SaaS Dashboard (78%)',
    },
  ]);

  return { admin, leader1, leader2, pendingLeader, member1, member2, proj1, proj2, proj3, proj4 };
};
