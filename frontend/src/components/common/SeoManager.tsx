import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useSiteSettings } from '../../context/SiteSettingsContext';

const SITE_ORIGIN = 'https://rivyant-tech-frontend.vercel.app';

interface RouteSeoMeta {
  title: string;
  description: string;
  keywords?: string;
  noindex?: boolean;
}

const PUBLIC_ROUTE_SEO: Record<string, RouteSeoMeta> = {
  '/': {
    title: 'Rivyant Tech — Best Web Development & Digital Business Growth Company',
    description:
      'Rivyant Tech (Rivyant Digital Solutions) builds high-converting websites, full-stack web apps, custom software, and digital growth systems in Udaipur, Rajasthan.',
    keywords:
      'Rivyant Tech, Rivyant, Rivyant Digital Solutions, best company for web development, business growth digital solutions, web development company Udaipur, custom software company India',
  },
  '/services': {
    title: 'Web Development, Software & Growth Services | Rivyant Tech',
    description:
      'Explore Rivyant Tech services: website development, full-stack web applications, e-commerce platforms, UI/UX design, backend APIs, and business growth software.',
  },
  '/projects': {
    title: 'Portfolio & Live Client Projects | Rivyant Tech',
    description:
      'View live websites, SaaS platforms, e-commerce storefronts, and custom software built by Rivyant Tech for growing businesses.',
  },
  '/team': {
    title: 'Leadership & Engineering Team | Rivyant Tech',
    description:
      'Meet the software engineers, project leaders, and digital product architects behind Rivyant Tech (Rivyant Digital Solutions).',
  },
  '/plans': {
    title: 'Web Development Pricing & Packages | Rivyant Tech',
    description:
      'Transparent website, application, and custom software development packages built for startups and growing enterprises.',
  },
  '/about': {
    title: 'About Rivyant Tech — Digital Engineering & Business Growth Partner',
    description:
      'Learn how Rivyant Tech partners with startups and enterprises in Udaipur and worldwide to deliver secure, scalable websites and custom software.',
  },
  '/contact': {
    title: 'Contact Rivyant Tech — Start Your Web or Software Project',
    description:
      'Contact Rivyant Tech in Udaipur, Rajasthan (rivyanttech@gmail.com, +91 9660277327) to launch your website, app, or business growth platform.',
  },
  '/privacy-policy': {
    title: 'Privacy Policy | Rivyant Tech',
    description: 'Privacy policy and data security commitments for Rivyant Tech (Rivyant Digital Solutions).',
  },
  '/terms': {
    title: 'Terms & Conditions | Rivyant Tech',
    description: 'Terms and conditions for websites and digital solutions services provided by Rivyant Tech.',
  },
};

const upsertMetaTag = (attr: 'name' | 'property', key: string, content: string): void => {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
};

const upsertCanonical = (href: string): void => {
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
};

export const SeoManager: React.FC = () => {
  const { pathname } = useLocation();
  const { settings } = useSiteSettings();

  useEffect(() => {
    const verificationToken = import.meta.env.VITE_GOOGLE_SITE_VERIFICATION as string | undefined;
    if (verificationToken && verificationToken.trim()) {
      upsertMetaTag('name', 'google-site-verification', verificationToken.trim());
    }
  }, []);

  useEffect(() => {
    const isPrivateRoute =
      pathname.startsWith('/admin') ||
      pathname.startsWith('/leader') ||
      pathname.startsWith('/member') ||
      pathname === '/login' ||
      pathname === '/register-leader' ||
      pathname === '/leader-status' ||
      pathname === '/access-denied';

    const company = settings?.companyName ? `${settings.companyName} Tech` : 'Rivyant Tech';

    let meta: RouteSeoMeta;
    if (isPrivateRoute) {
      meta = {
        title: `Workspace | ${company}`,
        description: `${company} internal project and operations workspace.`,
        noindex: true,
      };
    } else if (pathname.startsWith('/projects/')) {
      meta = {
        title: `Case Study & Project Details | ${company}`,
        description: `Explore live implementation, tech stack, and business impact delivered by ${company}.`,
      };
    } else {
      meta = PUBLIC_ROUTE_SEO[pathname] || PUBLIC_ROUTE_SEO['/'];
    }

    const canonicalPath = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');
    const canonicalUrl = `${SITE_ORIGIN}${canonicalPath}`;

    document.title = meta.title;
    upsertMetaTag('name', 'description', meta.description);
    if (meta.keywords) {
      upsertMetaTag('name', 'keywords', meta.keywords);
    }
    upsertMetaTag(
      'name',
      'robots',
      meta.noindex
        ? 'noindex, nofollow'
        : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
    );
    upsertCanonical(canonicalUrl);
    upsertMetaTag('property', 'og:title', meta.title);
    upsertMetaTag('property', 'og:description', meta.description);
    upsertMetaTag('property', 'og:url', canonicalUrl);
    upsertMetaTag('name', 'twitter:title', meta.title);
    upsertMetaTag('name', 'twitter:description', meta.description);
  }, [pathname, settings?.companyName]);

  return null;
};
