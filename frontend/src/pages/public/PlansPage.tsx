import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check } from 'lucide-react';
import { api } from '../../services/api';
import { PricingPlan } from '../../types';
import { Badge } from '../../components/common/Badge';
import { SkeletonCard } from '../../components/common/Skeleton';
import { RevealOnScroll } from '../../components/common/RevealOnScroll';

export const PlansPage: React.FC = () => {
  const [plans, setPlans] = useState<PricingPlan[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/public/plans')
      .then((res) => setPlans(res.data.data.plans || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="bg-white">
      <section className="nx-firm-grid border-b border-slate-200/80 py-6 sm:py-12">
        <div className="mx-auto max-w-7xl px-3.5 text-center sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-indigo-700 sm:px-3 sm:py-1 sm:text-xs">
              Engagement Models
            </span>
            <h1 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:mt-3 sm:text-4xl">
              Simple, <span className="nx-gradient-text">Transparent Plans</span>
            </h1>
            <p className="mt-2 text-xs text-slate-600 sm:mt-3 sm:text-base">
              Choose a clear starting package or partner with us on a custom software scope.
            </p>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-3.5 py-6 sm:px-6 sm:py-12 lg:px-8">
        {loading ? (
          <div className="grid gap-6 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : plans.length === 0 ? (
          <div className="nx-card mx-auto max-w-2xl bg-gradient-to-br from-white via-blue-50/40 to-violet-50/40 p-8 text-center">
            <h2 className="font-display text-lg font-bold text-slate-900">Custom Scope & Pricing</h2>
            <p className="mt-2 text-sm text-slate-600">
              Contact our team to receive a tailored proposal and milestone breakdown for your project.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-3">
            {plans.map((plan, idx) => (
              <RevealOnScroll key={plan._id} delayMs={Math.min(idx * 70, 210)} className="h-full">
                <div
                  className={`nx-card nx-card-interactive relative flex h-full flex-col overflow-hidden p-5 sm:p-8 ${
                    plan.isFeatured ? 'border-blue-500 ring-2 ring-blue-100 shadow-firm' : ''
                  }`}
                >
                {plan.isFeatured && (
                  <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-[#2563EB] via-[#7C3AED] to-[#10B981]" />
                )}
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-xl font-bold text-slate-900">{plan.name}</h2>
                  {plan.isFeatured && <Badge variant="blue">Featured</Badge>}
                </div>
                <p className="mt-1.5 text-sm text-slate-600">{plan.subtitle}</p>
                <div className="mt-6 flex items-baseline gap-2">
                  <span className="font-display text-3xl font-extrabold text-slate-900">{plan.priceLabel}</span>
                  {plan.billingCycle && (
                    <span className="text-xs text-slate-500">{plan.billingCycle}</span>
                  )}
                </div>
                {plan.description && (
                  <p className="mt-3 text-xs leading-relaxed text-slate-600">{plan.description}</p>
                )}
                <ul className="mt-6 flex-1 space-y-3 border-t border-slate-100 pt-6">
                  {plan.features.map((feat, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-600">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
                <Link
                  to={`/contact?service=${encodeURIComponent(plan.name + ' Plan')}`}
                  className={`mt-8 w-full ${plan.isFeatured ? 'nx-btn-primary' : 'nx-btn-secondary'}`}
                >
                  {plan.ctaText || 'Get Started'}
                </Link>
              </div>
              </RevealOnScroll>
            ))}
          </div>
        )}

        <RevealOnScroll className="nx-card mt-8 flex flex-col items-start justify-between gap-4 border-blue-100 bg-gradient-to-r from-blue-50/70 via-white to-violet-50/60 p-5 sm:mt-12 sm:flex-row sm:items-center sm:gap-6 sm:p-8">
          <div>
            <h3 className="font-display text-lg font-bold text-slate-900">Need a Custom Quote?</h3>
            <p className="mt-1 text-sm text-slate-600">
              Have specialized architecture, compliance, or multi-team delivery requirements? Let us tailor a proposal.
            </p>
          </div>
          <Link to="/contact" className="nx-btn-primary shrink-0">
            Contact for Custom Quote
          </Link>
        </RevealOnScroll>
      </div>
    </div>
  );
};
