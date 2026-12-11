import React from 'react';
import { Globe, Linkedin, User as UserIcon } from 'lucide-react';
import { User } from '../../types';
import { resolveAssetUrl } from '../../services/api';
import { sanitizeExternalUrl } from '../../utils/contactLinks';

export const TeamMemberCard: React.FC<{ member: User; compact?: boolean }> = ({
  member,
  compact = false,
}) => {
  const title = member.publicTitle || member.specialization || 'Team Specialist';
  const safeLinkedinUrl = sanitizeExternalUrl(member.linkedinUrl);
  const safePortfolioUrl = sanitizeExternalUrl(member.portfolioUrl);

  return (
    <article
      className={`nx-card nx-card-interactive group relative flex h-full overflow-hidden transition duration-200 hover:-translate-y-1 hover:shadow-card ${
        compact ? 'flex-col' : 'flex-row items-stretch gap-3 p-3 sm:flex-col sm:gap-0 sm:p-0'
      }`}
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 h-1 bg-gradient-to-r from-[#2563EB] via-[#7C3AED] to-[#10B981]" />
      {/* Uniform Image Frame */}
      <div
        className={`relative shrink-0 overflow-hidden bg-slate-50 ${
          compact
            ? 'h-36 w-full border-b border-slate-200/80 sm:h-44'
            : 'h-24 w-24 rounded-xl border border-slate-200/80 sm:h-48 sm:w-full sm:rounded-none sm:border-0 sm:border-b sm:border-slate-200/80'
        }`}
      >
        {member.profileImage ? (
          <img
            src={resolveAssetUrl(member.profileImage)}
            alt={member.name}
            className="h-full w-full object-cover object-top transition duration-300 group-hover:scale-[1.02]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-blue-50 via-violet-50 to-emerald-50 dark:from-slate-800 dark:via-slate-900 dark:to-slate-800">
            <div
              className={`flex items-center justify-center rounded-full border-2 border-white bg-white font-bold text-[#2563EB] shadow-card ${
                compact
                  ? 'h-14 w-14 text-lg sm:h-16 sm:w-16 sm:text-xl'
                  : 'h-11 w-11 text-base sm:h-16 sm:w-16 sm:text-xl'
              }`}
            >
              {member.name ? member.name.charAt(0).toUpperCase() : <UserIcon className="h-5 w-5 sm:h-7 sm:w-7" />}
            </div>
          </div>
        )}
        <div
          className={`pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-slate-900/20 to-transparent ${
            compact ? '' : 'hidden sm:block'
          }`}
        />
        <span
          className={`absolute rounded-full bg-white/95 font-semibold text-slate-900 shadow-sm backdrop-blur-sm ${
            compact
              ? 'bottom-2 left-2.5 max-w-[calc(100%-1.25rem)] truncate px-2 py-0.5 text-[10px] sm:bottom-3 sm:left-3 sm:px-2.5 sm:text-[11px]'
              : 'bottom-3 left-3 hidden max-w-[calc(100%-1.5rem)] truncate px-2.5 py-0.5 text-[11px] sm:inline-flex'
          }`}
        >
          {title}
        </span>
      </div>

      <div
        className={`flex min-w-0 flex-1 flex-col ${
          compact ? 'p-3.5 sm:p-4' : 'p-0 sm:p-5'
        }`}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            {!compact && (
              <span className="mb-1 inline-flex max-w-full truncate rounded-full bg-sky-50 px-2 py-0.5 text-[10px] font-semibold text-sky-700 sm:hidden">
                {title}
              </span>
            )}
            <h3 className="truncate text-sm font-semibold text-brand-text sm:text-base">{member.name}</h3>
            {member.specialization && member.publicTitle && (
              <p className="truncate text-[11px] text-brand-muted sm:mt-0.5 sm:text-xs">{member.specialization}</p>
            )}
          </div>
          {member.experience && (
            <span className="shrink-0 rounded-md bg-brand-secondary px-1.5 py-0.5 text-[10px] font-medium text-brand-muted sm:px-2 sm:text-[11px]">
              {member.experience}
            </span>
          )}
        </div>

        {member.bio && (
          <p
            className={`text-brand-muted ${
              compact
                ? 'mt-2 line-clamp-2 text-[11px] leading-relaxed sm:text-xs'
                : 'mt-1.5 line-clamp-2 text-[11px] leading-snug sm:mt-3 sm:line-clamp-4 sm:text-xs sm:leading-relaxed'
            }`}
          >
            {member.bio}
          </p>
        )}

        {!compact && member.skills?.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1 sm:mt-4 sm:gap-1.5">
            {member.skills.slice(0, 5).map((skill, idx) => (
              <span
                key={skill}
                className={`rounded-md bg-brand-secondary px-1.5 py-0.5 text-[10px] font-medium text-brand-muted sm:px-2 sm:text-[11px] ${
                  idx >= 2 ? 'hidden sm:inline-flex' : 'inline-flex'
                }`}
              >
                {skill}
              </span>
            ))}
          </div>
        )}

        {(safeLinkedinUrl || safePortfolioUrl) && (
          <div
            className={`mt-auto flex items-center gap-1.5 border-t border-slate-100 sm:gap-2 ${
              compact ? 'mt-3 pt-2.5 sm:pt-3' : 'mt-2 pt-2 sm:mt-4 sm:pt-3.5'
            }`}
          >
            {safeLinkedinUrl && (
              <a
                href={safeLinkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${member.name} LinkedIn`}
                className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 shadow-soft transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600 sm:h-8 sm:w-8"
              >
                <Linkedin className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              </a>
            )}
            {safePortfolioUrl && (
              <a
                href={safePortfolioUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${member.name} Portfolio`}
                className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 shadow-soft transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700 sm:h-8 sm:w-8"
              >
                <Globe className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              </a>
            )}
          </div>
        )}
      </div>
    </article>
  );
};
