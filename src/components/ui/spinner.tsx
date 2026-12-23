import { Loader2Icon } from 'lucide-react'

import { cn } from '@/lib/utils'

/**
 * A loading spinner drawn in the current text colour, with a thick stroke to
 * match the bold pop style. It only spins for people who allow motion.
 */
function Spinner({ className, ...props }: React.ComponentProps<'svg'>) {
  return (
    <Loader2Icon
      role="status"
      aria-label="Loading"
      strokeWidth={3}
      className={cn('size-4 motion-safe:animate-spin', className)}
      {...props}
    />
  )
}

export { Spinner }
