/** The order of the trips on the home page. Cancelled trips aren't shown. */
export const statusOrder = ['ongoing', 'planning', 'completed']

export const statusConfig: Record<
  string,
  {
    dot: string
    badgeBg: string
    badgeText: string
    cardBg: string
    cardBorder: string
    cardShadow: string
    daysColor: string
    pulse: boolean
    label: string
  }
> = {
  ongoing: {
    dot: 'bg-emerald-500',
    badgeBg: 'bg-emerald-50',
    badgeText: 'text-emerald-700',
    cardBg: 'bg-emerald-50/50',
    cardBorder: 'border-emerald-200/60',
    cardShadow:
      'shadow-[0_1px_4px_rgba(16,185,129,0.08),0_0_0_1px_rgba(16,185,129,0.06)]',
    daysColor: 'text-emerald-600',
    pulse: true,
    label: 'Ongoing',
  },
  planning: {
    dot: 'bg-amber-400',
    badgeBg: 'bg-amber-50',
    badgeText: 'text-amber-700',
    cardBg: 'bg-amber-50/50',
    cardBorder: 'border-amber-200/60',
    cardShadow:
      'shadow-[0_1px_4px_rgba(251,191,36,0.08),0_0_0_1px_rgba(251,191,36,0.06)]',
    daysColor: 'text-amber-600',
    pulse: false,
    label: 'Planning',
  },
  completed: {
    dot: 'bg-violet-500',
    badgeBg: 'bg-violet-50',
    badgeText: 'text-violet-700',
    cardBg: 'bg-violet-50/40',
    cardBorder: 'border-violet-200/60',
    cardShadow:
      'shadow-[0_1px_4px_rgba(139,92,246,0.08),0_0_0_1px_rgba(139,92,246,0.06)]',
    daysColor: 'text-violet-600',
    pulse: false,
    label: 'Completed',
  },
  cancelled: {
    dot: 'bg-red-400',
    badgeBg: 'bg-red-50',
    badgeText: 'text-red-700',
    cardBg: 'bg-red-50/30',
    cardBorder: 'border-red-200/60',
    cardShadow:
      'shadow-[0_1px_4px_rgba(248,113,113,0.08),0_0_0_1px_rgba(248,113,113,0.06)]',
    daysColor: 'text-red-600',
    pulse: false,
    label: 'Cancelled',
  },
}
