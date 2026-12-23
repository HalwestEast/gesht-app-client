import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { pickPalette } from '@/lib/palettes'
import { cn } from '@/lib/utils'
import getInitials from '@/utils/getInitials'

/** Circle size and matching initials size for each avatar size. */
const SIZES = {
  sm: { circle: 'size-7', initials: 'text-[10px]' },
  md: { circle: 'size-9', initials: 'text-xs' },
  lg: { circle: 'size-10', initials: 'text-sm' },
}

/**
 * A person's round avatar in the pop style: an ink outline and, when there
 * is no photo, their initials on a soft colour. The colour is picked from
 * `seed` (use the person's id), so everyone keeps the same colour everywhere.
 *
 *   <PersonAvatar name={user.name} image={user.image} seed={user.id} size="lg" />
 */
export function PersonAvatar({
  name,
  image,
  seed,
  size = 'md',
  className,
}: {
  name: string | null | undefined
  image?: string | null
  seed: string | number
  size?: keyof typeof SIZES
  className?: string
}) {
  return (
    <Avatar
      className={cn('border-2 border-ink', SIZES[size].circle, className)}
    >
      <AvatarImage src={image ?? undefined} alt="" />
      <AvatarFallback
        className={cn(
          'font-bold text-ink',
          SIZES[size].initials,
          pickPalette(seed).soft,
        )}
      >
        {getInitials(name ?? null)}
      </AvatarFallback>
    </Avatar>
  )
}
