import React from 'react';
import { Globe, Linkedin, User as UserIcon } from 'lucide-react';
import { User } from '../../types';
import { resolveAssetUrl } from '../../services/api';

export const TeamMemberCard: React.FC<{ member: User; compact?: boolean }> = ({
  member,
  compact = false,
}) => {
  const title = member.publicTitle || member.specialization || 'Team Specialist';

  return (
    <article className="nx-card group flex flex-col overflow-hidden transition duration-200 hover:-translate-y-1 hover:shadow-card">
      {/* Prominent Portrait Image Header */}
      <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-slate-200/80 bg-slate-50">
        {member.profileImage ? (
          <img
            src={resolveAssetUrl(member.profileImage)}
            alt={member.name}
            className="h-full w-full object-cover object-top transition duration-300 group-hover:scale-[1.02]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-blue-50 via-violet-50 to-emerald-50">
            <div className="flex h-20 w-20 items-center justify-center rounded-full border-2 border-white bg-white text-2xl font-bold text-[#2563EB] shadow-card">
              {member.name ? member.name.charAt(0).toUpperCase() : <UserIcon className="h-8 w-8" />}
            </div>
          </div>
        )}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-slate-900/20 to-transparent" />
        <span className="absolute bottom-3 left-3 rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-semibold text-slate-900 shadow-sm backdrop-blur-sm">
          {title}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="text-base font-semibold text-brand-text">{member.name}</h3>
            {member.specialization && member.publicTitle && (
              <p className="mt-0.5 text-xs text-brand-muted">{member.specialization}</p>
            )}
          </div>
          {member.experience && (
            <span className="shrink-0 rounded-md bg-brand-secondary px-2 py-0.5 text-[11px] font-medium text-brand-muted">
              {member.experience}
            </span>
          )}
        </div>

        {member.bio && (
          <p
            className={`mt-3 text-xs leading-relaxed text-brand-muted ${
              compact ? 'line-clamp-3' : 'line-clamp-4'
            }`}
          >
            {member.bio}
          </p>
        )}

        {!compact && member.skills?.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {member.skills.slice(0, 5).map((skill) => (
              <span
                key={skill}
                className="rounded-md bg-brand-secondary px-2 py-0.5 text-[11px] font-medium text-brand-muted"
              >
                {skill}
              </span>
            ))}
          </div>
        )}

        {(member.linkedinUrl || member.portfolioUrl) && (
          <div className="mt-4 mt-auto flex items-center gap-2 border-t border-slate-100 pt-3.5">
            {member.linkedinUrl && (
              <a
                href={member.linkedinUrl}
                target="_blank"
                rel="noreferrer"
                aria-label={`${member.name} LinkedIn`}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 shadow-soft transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600"
              >
                <Linkedin className="h-4 w-4" />
              </a>
            )}
            {member.portfolioUrl && (
              <a
                href={member.portfolioUrl}
                target="_blank"
                rel="noreferrer"
                aria-label={`${member.name} Portfolio`}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 shadow-soft transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700"
              >
                <Globe className="h-4 w-4" />
              </a>
            )}
          </div>
        )}
      </div>
    </article>
  );
};
