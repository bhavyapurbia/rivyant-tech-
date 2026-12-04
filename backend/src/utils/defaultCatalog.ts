export const DEFAULT_SERVICES = [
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

export const DEFAULT_PLANS = [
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
];
