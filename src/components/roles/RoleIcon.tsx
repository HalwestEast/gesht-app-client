import { HugeiconsIcon } from '@hugeicons/react'
import type { ResponsibilityType } from '@/hooks/api/Useresponsibilities'
import { RESPONSIBILITY_CONFIG } from '@/config/Responsibilityconfig'
import { cn } from '@/lib/utils'

const SIZES = {
  sm: { circle: 'size-7', icon: 'size-4' },
  lg: { circle: 'size-10', icon: 'size-5' },
}

/** The round colour badge of a role: its icon on a pale circle of its own colour. */
export function RoleIcon({
  type,
  size = 'sm',
}: {
  type: ResponsibilityType
  size?: keyof typeof SIZES
}) {
  const config = RESPONSIBILITY_CONFIG[type]
  return (
    // config.color is a text colour (e.g. text-blue-500): the icon uses it,
    // and bg-current/15 turns the same colour into a pale circle behind it
    <span
      className={cn(
        'grid shrink-0 place-items-center rounded-full bg-current/15',
        SIZES[size].circle,
        config.color,
      )}
    >
      <HugeiconsIcon
        icon={config.icon}
        strokeWidth={2.5}
        className={SIZES[size].icon}
      />
    </span>
  )
}
