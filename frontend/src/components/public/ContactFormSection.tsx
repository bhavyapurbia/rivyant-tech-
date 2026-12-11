import React, { useEffect, useState } from 'react';
import { CheckCircle2, Send } from 'lucide-react';
import { api, getApiErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { useSiteSettings } from '../../context/SiteSettingsContext';
import { Service } from '../../types';

export const ContactFormSection: React.FC<{ services?: Service[]; defaultService?: string }> = ({
  services: servicesProp,
  defaultService = '',
}) => {
  const { showToast } = useToast();
  const { settings, services: contextServices } = useSiteSettings();
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const dbServices = servicesProp && servicesProp.length > 0 ? servicesProp : contextServices;
  const baseOptions =
    dbServices.length > 0 ? dbServices.map((s) => s.title) : ['General Project Inquiry'];
  const serviceOptions =
    defaultService && !baseOptions.includes(defaultService)
      ? [defaultService, ...baseOptions]
      : baseOptions;

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    serviceInterestedIn: defaultService || baseOptions[0],
    budgetRange: '',
    message: '',
  });

  useEffect(() => {
    if (!defaultService && dbServices.length > 0 && !baseOptions.includes(form.serviceInterestedIn)) {
      setForm((prev) => ({ ...prev, serviceInterestedIn: dbServices[0].title }));
    }
  }, [dbServices, defaultService, baseOptions, form.serviceInterestedIn]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/contact', form);
      setSubmitted(true);
      showToast('Inquiry submitted! Our team will respond shortly.', 'success');
      setForm({
        name: '',
        email: '',
        phone: '',
        company: '',
        serviceInterestedIn: serviceOptions[0] || 'General Project Inquiry',
        budgetRange: '',
        message: '',
      });
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to submit inquiry.'), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="nx-card p-8 text-center">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <h3 className="text-lg font-semibold text-brand-text">Message Received</h3>
        <p className="mt-2 text-sm text-brand-muted">
          Thank you for contacting {settings?.companyName || 'Rivyant'}. Your inquiry has been logged and our team will reach out shortly.
        </p>
        <button
          type="button"
          onClick={() => setSubmitted(false)}
          className="nx-btn-secondary mt-5"
        >
          Send Another Inquiry
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="nx-card relative space-y-4 overflow-hidden p-5 sm:p-8">
      <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-[#2563EB] via-[#7C3AED] to-[#10B981]" />
      <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div>
          <h3 className="font-display text-base font-bold text-slate-900 sm:text-lg">Send Us a Message</h3>
          <p className="text-xs text-slate-500">Quick response within 24 hours from our engineering leads.</p>
        </div>
        <span className="hidden rounded-full bg-blue-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-blue-700 sm:inline-flex">
          Free Consultation
        </span>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-brand-text">Full Name *</label>
          <input
            required
            type="text"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Alex Morgan"
            className="nx-input"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-brand-text">Email Address *</label>
          <input
            required
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="alex@company.com"
            className="nx-input"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-brand-text">Phone Number</label>
          <input
            type="tel"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            placeholder="+91 98765 43210"
            className="nx-input"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-brand-text">Company</label>
          <input
            type="text"
            value={form.company}
            onChange={(e) => setForm({ ...form, company: e.target.value })}
            placeholder="Acme Corp"
            className="nx-input"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-brand-text">
            Service Interested In *
          </label>
          <select
            required
            value={form.serviceInterestedIn}
            onChange={(e) => setForm({ ...form, serviceInterestedIn: e.target.value })}
            className="nx-input"
          >
            {serviceOptions.map((title) => (
              <option key={title} value={title}>
                {title}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-brand-text">
            Budget Range (Optional)
          </label>
          <select
            value={form.budgetRange}
            onChange={(e) => setForm({ ...form, budgetRange: e.target.value })}
            className="nx-input"
          >
            <option value="">Prefer not to say / Discuss later</option>
            <option value="Under $2,500">Under $2,500</option>
            <option value="$2,500 - $5,000">$2,500 - $5,000</option>
            <option value="$5,000 - $15,000">$5,000 - $15,000</option>
            <option value="$15,000 - $30,000">$15,000 - $30,000</option>
            <option value="$30,000+">$30,000+</option>
          </select>
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-medium text-brand-text">Project Details *</label>
        <textarea
          required
          rows={4}
          minLength={10}
          value={form.message}
          onChange={(e) => setForm({ ...form, message: e.target.value })}
          placeholder="Tell us about your goals, timeline, and key requirements..."
          className="nx-input"
        />
      </div>

      <button type="submit" disabled={submitting} className="nx-btn-primary w-full py-2.5">
        <Send className="h-4 w-4" />
        {submitting ? 'Submitting Inquiry...' : 'Send Message'}
      </button>
    </form>
  );
};
