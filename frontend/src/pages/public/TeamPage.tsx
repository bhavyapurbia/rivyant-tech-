import React, { useEffect, useState } from 'react';
import { Users } from 'lucide-react';
import { api } from '../../services/api';
import { User } from '../../types';
import { useSiteSettings } from '../../context/SiteSettingsContext';
import { SkeletonCard } from '../../components/common/Skeleton';
import { EmptyState } from '../../components/common/EmptyState';
import { TeamMemberCard } from '../../components/public/TeamMemberCard';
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
      <section className="nx-firm-grid border-b border-slate-200/80 py-8 sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-sky-700">
                Our People
              </span>
              <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                Leadership & <span className="nx-gradient-text">Engineering Team</span>
              </h1>
              <p className="mt-3 text-sm text-slate-600 sm:text-base">
                Meet the architects, team leaders, and specialists driving delivery across {settings?.companyName || 'Rivyant'}.
              </p>
            </div>
            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-1.5 shadow-card">
                <img
                  src={STUDIO_VISUALS.webDev}
                  alt="Rivyant engineering team collaborating"
                  className="aspect-[16/9] w-full rounded-xl object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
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
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {team.map((member) => (
              <TeamMemberCard key={member._id} member={member} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
