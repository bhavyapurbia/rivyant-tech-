import React, { useEffect, useState } from 'react';
import { Users } from 'lucide-react';
import { api } from '../../services/api';
import { User } from '../../types';
import { useSiteSettings } from '../../context/SiteSettingsContext';
import { SkeletonCard } from '../../components/common/Skeleton';
import { EmptyState } from '../../components/common/EmptyState';
import { TeamMemberCard } from '../../components/public/TeamMemberCard';
import { RevealOnScroll } from '../../components/common/RevealOnScroll';
import { STUDIO_VISUALS } from '../../utils/serviceVisuals';

export const TeamPage: React.FC = () => {
  const { settings } = useSiteSettings();
  const [team, setTeam] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/public/team')
      .then((res) => setTeam(res.data.data.team || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="bg-white">
      <section className="nx-firm-grid border-b border-slate-200/80 py-5 sm:py-12">
        <div className="mx-auto max-w-7xl px-3.5 sm:px-6 lg:px-8">
          <div className="grid items-center gap-4 sm:gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-sky-700 sm:px-3 sm:py-1 sm:text-xs">
                Our People
              </span>
              <h1 className="mt-2 font-display text-xl font-extrabold tracking-tight text-slate-900 sm:mt-3 sm:text-3xl lg:text-4xl">
                Leadership & <span className="nx-gradient-text">Engineering Team</span>
              </h1>
              <p className="mt-1.5 text-xs text-slate-600 sm:mt-3 sm:text-base">
                Meet the architects, team leaders, and specialists driving delivery across {settings?.companyName || 'Rivyant'}.
              </p>
            </div>
            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-xl border border-slate-200/80 bg-white p-1 shadow-card sm:rounded-2xl sm:p-1.5">
                <img
                  src={STUDIO_VISUALS.webDev}
                  alt="Rivyant engineering team collaborating"
                  className="aspect-[16/9] max-h-40 w-full rounded-lg object-cover sm:max-h-none sm:rounded-xl"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-3.5 py-6 sm:px-6 sm:py-12 lg:px-8">
        {loading ? (
          <div className="grid gap-3 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 lg:gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : team.length === 0 ? (
          <EmptyState
            icon={<Users className="h-6 w-6" />}
            title="Team profiles coming soon"
            description="Our leadership and engineering team directory will appear here once published."
          />
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 lg:gap-6">
            {team.map((member, idx) => (
              <RevealOnScroll key={member._id} delayMs={Math.min(idx * 55, 220)} className="h-full">
                <TeamMemberCard member={member} />
              </RevealOnScroll>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
