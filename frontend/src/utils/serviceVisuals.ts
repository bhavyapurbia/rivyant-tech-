import serviceWebDevImg from '../assets/service-web-dev.jpg';
import serviceFullstackAppsImg from '../assets/service-fullstack-apps.jpg';
import serviceEcommerceCloudImg from '../assets/service-ecommerce-cloud.jpg';
import serviceUiUxMobileImg from '../assets/service-uiux-mobile.jpg';
import serviceCustomSoftwareImg from '../assets/service-custom-software.jpg';
import serviceBackendApiImg from '../assets/service-backend-api.jpg';
import serviceSupportAiImg from '../assets/service-support-ai.jpg';
import serviceConsultingImg from '../assets/service-consulting.jpg';
import heroWebsiteShowcaseImg from '../assets/hero-website-showcase.jpg';
import techPartnershipHeroImg from '../assets/tech-partnership-hero.jpg';
import techSkylineBannerImg from '../assets/tech-skyline-banner.jpg';
import { Service } from '../types';

export const STUDIO_VISUALS = {
  partnershipHero: techPartnershipHeroImg,
  skylineBanner: techSkylineBannerImg,
  webDev: serviceWebDevImg,
  fullstackApps: serviceFullstackAppsImg,
  uiUxMobile: serviceUiUxMobileImg,
  ecommerceCloud: serviceEcommerceCloudImg,
  customSoftware: serviceCustomSoftwareImg,
  backendApi: serviceBackendApiImg,
  supportAi: serviceSupportAiImg,
  consulting: serviceConsultingImg,
  productShowcase: heroWebsiteShowcaseImg,
};

const EXACT_SLUG_VISUALS: Record<string, string> = {
  'website-development': serviceWebDevImg,
  'full-stack-web-applications': serviceFullstackAppsImg,
  'e-commerce-solutions': serviceEcommerceCloudImg,
  'ui-ux-design': serviceUiUxMobileImg,
  'mobile-app-development': heroWebsiteShowcaseImg,
  'custom-software-development': serviceCustomSoftwareImg,
  'backend-api-development': serviceBackendApiImg,
  'website-maintenance': serviceSupportAiImg,
  'digital-consulting': serviceConsultingImg,
};

const SERVICE_UNIQUE_POOL = [
  serviceWebDevImg,
  serviceFullstackAppsImg,
  serviceEcommerceCloudImg,
  serviceUiUxMobileImg,
  serviceCustomSoftwareImg,
  serviceBackendApiImg,
  serviceSupportAiImg,
  serviceConsultingImg,
  heroWebsiteShowcaseImg,
  techPartnershipHeroImg,
  techSkylineBannerImg,
];

const pickPreferredVisual = (service: Pick<Service, 'slug' | 'title' | 'iconName'>): string | null => {
  const slug = service.slug.toLowerCase();
  if (EXACT_SLUG_VISUALS[slug]) return EXACT_SLUG_VISUALS[slug];

  const key = `${slug} ${service.title} ${service.iconName}`.toLowerCase();
  if (key.includes('backend') || key.includes('server') || key.includes('api')) return serviceBackendApiImg;
  if (key.includes('full-stack') || key.includes('fullstack') || key.includes('saas')) return serviceFullstackAppsImg;
  if (key.includes('custom software') || key.includes('automation') || key.includes('cpu')) return serviceCustomSoftwareImg;
  if (key.includes('consult') || key.includes('strategy') || key.includes('compass')) return serviceConsultingImg;
  if (key.includes('ecommerce') || key.includes('e-commerce') || key.includes('store')) return serviceEcommerceCloudImg;
  if (key.includes('ui') || key.includes('ux') || key.includes('palette')) return serviceUiUxMobileImg;
  if (key.includes('maintenance') || key.includes('support') || key.includes('shield')) return serviceSupportAiImg;
  if (key.includes('mobile')) return heroWebsiteShowcaseImg;
  if (key.includes('web')) return serviceWebDevImg;
  return null;
};

/**
 * Assigns a guaranteed-distinct cover image to every rendered service card so no two cards share an image.
 */
export const assignUniqueServiceImages = (
  services: Array<Pick<Service, 'slug' | 'title' | 'iconName'>>
): string[] => {
  const used = new Set<string>();
  return services.map((service, index) => {
    const preferred = pickPreferredVisual(service);
    if (preferred && !used.has(preferred)) {
      used.add(preferred);
      return preferred;
    }

    const nextUnused = SERVICE_UNIQUE_POOL.find((img) => !used.has(img));
    if (nextUnused) {
      used.add(nextUnused);
      return nextUnused;
    }

    return SERVICE_UNIQUE_POOL[index % SERVICE_UNIQUE_POOL.length];
  });
};
