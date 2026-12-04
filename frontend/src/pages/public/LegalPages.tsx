import React from 'react';
import { useSiteSettings } from '../../context/SiteSettingsContext';

export const PrivacyPolicyPage: React.FC = () => {
  const { settings } = useSiteSettings();
  const companyName = settings?.companyName || 'Rivyant';

  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-brand-text">Privacy Policy</h1>
      <p className="mt-2 text-sm text-brand-muted">Last updated: December 2026</p>
      <div className="mt-8 space-y-5 text-sm leading-relaxed text-brand-muted">
        <p>
          {companyName} respects your privacy and handles all personal and business contact information submitted through our platform responsibly.
        </p>
        <h2 className="text-base font-semibold text-brand-text">Information We Collect</h2>
        <p>
          When you submit a contact inquiry or team leader registration, we collect only the details you provide (such as name, email, company, and project goals) to respond to your request or evaluate your application.
        </p>
        <h2 className="text-base font-semibold text-brand-text">Data Security & Confidentiality</h2>
        <p>
          Internal project records, private client information, and restricted documents are stored in protected databases with role-based access control and are never published unless explicitly authorized.
        </p>
      </div>
    </div>
  );
};

export const TermsPage: React.FC = () => {
  const { settings } = useSiteSettings();
  const companyName = settings?.companyName || 'Rivyant';

  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-brand-text">Terms & Conditions</h1>
      <p className="mt-2 text-sm text-brand-muted">Last updated: December 2026</p>
      <div className="mt-8 space-y-5 text-sm leading-relaxed text-brand-muted">
        <p>
          By accessing the {companyName} website and project management platform, you agree to comply with applicable laws and authorized usage policies.
        </p>
        <h2 className="text-base font-semibold text-brand-text">Authorized Platform Access</h2>
        <p>
          Dashboard access is restricted to verified administrators, approved team leaders, and authorized personnel. Attempting to bypass access controls or inspect unauthorized project resources is strictly prohibited.
        </p>
        <h2 className="text-base font-semibold text-brand-text">Project Showcase & Intellectual Property</h2>
        <p>
          All trademarks, designs, and published case studies displayed on the {companyName} website remain the property of {companyName} or respective clients as agreed in individual project contracts.
        </p>
      </div>
    </div>
  );
};
