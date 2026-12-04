export interface StudioAccent {
  iconBg: string;
  iconText: string;
  borderTop: string;
  badgeBg: string;
  dotColor: string;
  ringHover: string;
  linkColor: string;
}

export const STUDIO_ACCENTS: StudioAccent[] = [
  {
    iconBg: 'bg-blue-50 ring-1 ring-blue-200/70',
    iconText: 'text-blue-600',
    borderTop: 'from-blue-500 to-indigo-500',
    badgeBg: 'bg-blue-50 text-blue-700',
    dotColor: 'bg-blue-500',
    ringHover: 'hover:border-blue-300',
    linkColor: 'text-blue-600',
  },
  {
    iconBg: 'bg-violet-50 ring-1 ring-violet-200/70',
    iconText: 'text-violet-600',
    borderTop: 'from-violet-500 to-purple-500',
    badgeBg: 'bg-violet-50 text-violet-700',
    dotColor: 'bg-violet-500',
    ringHover: 'hover:border-violet-300',
    linkColor: 'text-violet-600',
  },
  {
    iconBg: 'bg-emerald-50 ring-1 ring-emerald-200/70',
    iconText: 'text-emerald-600',
    borderTop: 'from-emerald-500 to-teal-500',
    badgeBg: 'bg-emerald-50 text-emerald-700',
    dotColor: 'bg-emerald-500',
    ringHover: 'hover:border-emerald-300',
    linkColor: 'text-emerald-600',
  },
  {
    iconBg: 'bg-rose-50 ring-1 ring-rose-200/70',
    iconText: 'text-rose-600',
    borderTop: 'from-rose-500 to-pink-500',
    badgeBg: 'bg-rose-50 text-rose-700',
    dotColor: 'bg-rose-500',
    ringHover: 'hover:border-rose-300',
    linkColor: 'text-rose-600',
  },
  {
    iconBg: 'bg-amber-50 ring-1 ring-amber-200/70',
    iconText: 'text-amber-600',
    borderTop: 'from-amber-500 to-orange-500',
    badgeBg: 'bg-amber-50 text-amber-700',
    dotColor: 'bg-amber-500',
    ringHover: 'hover:border-amber-300',
    linkColor: 'text-amber-600',
  },
  {
    iconBg: 'bg-sky-50 ring-1 ring-sky-200/70',
    iconText: 'text-sky-600',
    borderTop: 'from-sky-500 to-cyan-500',
    badgeBg: 'bg-sky-50 text-sky-700',
    dotColor: 'bg-sky-500',
    ringHover: 'hover:border-sky-300',
    linkColor: 'text-sky-600',
  },
  {
    iconBg: 'bg-indigo-50 ring-1 ring-indigo-200/70',
    iconText: 'text-indigo-600',
    borderTop: 'from-indigo-500 to-blue-600',
    badgeBg: 'bg-indigo-50 text-indigo-700',
    dotColor: 'bg-indigo-500',
    ringHover: 'hover:border-indigo-300',
    linkColor: 'text-indigo-600',
  },
  {
    iconBg: 'bg-teal-50 ring-1 ring-teal-200/70',
    iconText: 'text-teal-600',
    borderTop: 'from-teal-500 to-emerald-500',
    badgeBg: 'bg-teal-50 text-teal-700',
    dotColor: 'bg-teal-500',
    ringHover: 'hover:border-teal-300',
    linkColor: 'text-teal-600',
  },
  {
    iconBg: 'bg-fuchsia-50 ring-1 ring-fuchsia-200/70',
    iconText: 'text-fuchsia-600',
    borderTop: 'from-fuchsia-500 to-purple-500',
    badgeBg: 'bg-fuchsia-50 text-fuchsia-700',
    dotColor: 'bg-fuchsia-500',
    ringHover: 'hover:border-fuchsia-300',
    linkColor: 'text-fuchsia-600',
  },
];

export const getStudioAccent = (index: number): StudioAccent =>
  STUDIO_ACCENTS[((index % STUDIO_ACCENTS.length) + STUDIO_ACCENTS.length) % STUDIO_ACCENTS.length];
