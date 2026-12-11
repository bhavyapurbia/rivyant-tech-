import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import { api } from '../../services/api';
import { PricingPlan } from '../../types';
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
          <div className="nx-card mx-auto max-w-2xl bg-gradient-to-br from-white via-blue-50/40 to-violet-50/40 p-8 text-center dark:from-slate-900 dark:via-slate-900 dark:to-indigo-950/60">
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
                  className={`nx-card nx-card-interactive relative flex h-full flex-col overflow-hidden p-5 transition duration-300 hover:-translate-y-1 sm:p-7 ${
                    plan.isFeatured
                      ? 'border-blue-400/90 ring-4 ring-blue-500/10 shadow-[0_24px_50px_-16px_rgba(37,99,235,0.2)]'
                      : 'border-slate-200/90 shadow-[0_12px_34px_-14px_rgba(15,23,42,0.08)]'
                  }`}
                >
                  <div
                    className={`absolute inset-x-0 top-0 h-1 ${
                      plan.isFeatured
                        ? 'bg-gradient-to-r from-[#2563EB] to-[#4F46E5]'
                        : 'bg-slate-200/90 dark:bg-slate-700'
                    }`}
                  />

                  <div
                    className={`mt-1 rounded-2xl border p-4 ${
                      plan.isFeatured
                        ? 'border-blue-200/80 bg-gradient-to-br from-blue-50/90 via-indigo-50/50 to-sky-50/80 dark:border-blue-800/50 dark:from-blue-950/60 dark:via-indigo-950/40 dark:to-slate-900'
                        : 'border-slate-200/75 bg-slate-50/85 dark:border-slate-800 dark:bg-slate-900/75'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <span
                          className={`text-[10px] font-bold uppercase tracking-[0.14em] ${
                            plan.isFeatured ? 'text-[#2563EB]' : 'text-slate-500'
                          }`}
                        >
                          {plan.isFeatured ? 'Most Popular' : 'Growth Package'}
                        </span>
                        <h2 className="mt-0.5 truncate font-display text-lg font-extrabold text-slate-900 sm:text-xl">
                          {plan.name}
                        </h2>
                      </div>
                      {plan.isFeatured && (
                        <span className="shrink-0 rounded-full bg-[#2563EB] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white shadow-soft">
                          Popular
                        </span>
                      )}
                    </div>

                    <p className="mt-1 text-xs leading-relaxed text-slate-600">{plan.subtitle}</p>

                    <div className="mt-4 flex items-baseline gap-2 border-t border-slate-200/80 pt-3">
                      <span className="font-display text-3xl font-extrabold tracking-tight text-slate-900">
                        {plan.priceLabel}
                      </span>
                      {plan.billingCycle && (
                        <span className="text-xs font-medium text-slate-500">{plan.billingCycle}</span>
                      )}
                    </div>
                  </div>

                  {plan.description && (
                    <p className="mt-4 px-0.5 text-xs leading-relaxed text-slate-600">{plan.description}</p>
                  )}

                  <ul className="mt-5 flex-1 space-y-2.5 px-0.5">
                    {plan.features.map((feat, fIdx) => (
                      <li key={fIdx} className="flex items-start gap-2.5 text-sm text-slate-700">
                        <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200/70">
                          <Check className="h-2.5 w-2.5" />
                        </span>
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>

                  <Link
                    to={`/contact?service=${encodeURIComponent(plan.name + ' Plan')}`}
                    className={`mt-7 w-full !rounded-full ${
                      plan.isFeatured ? 'nx-btn-primary' : 'nx-btn-secondary hover:!border-blue-400 hover:!bg-blue-50/70'
                    }`}
                  >
                    <span>{plan.ctaText || 'Get Started'}</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </RevealOnScroll>
            ))}
          </div>
        )}

        <RevealOnScroll className="nx-card relative mt-8 flex flex-col items-start justify-between gap-4 overflow-hidden border-slate-200/90 p-5 sm:mt-12 sm:flex-row sm:items-center sm:gap-6 sm:p-8">
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#2563EB] via-[#7C3AED] to-[#10B981]" />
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
