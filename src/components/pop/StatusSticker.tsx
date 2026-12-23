import { Sticker } from './Sticker'
import { statusConfig } from '@/config/StatusConfig'
import { cn } from '@/lib/utils'

/** A trip's status as a sticker, with a coloured dot (pulsing while ongoing). */
export function StatusSticker({
  status,
  className,
}: {
  status: string
  className?: string
}) {
  const c = statusConfig[status] ?? statusConfig.planning

  return (
    <Sticker className={className}>
      <span className="relative flex size-2">
        {c.pulse && (
          <span
            className={cn(
              'absolute inline-flex size-full animate-ping rounded-full opacity-75 motion-reduce:hidden',
              c.dot,
            )}
          />
        )}
        <span
          className={cn('relative inline-flex size-2 rounded-full', c.dot)}
        />
      </span>
      {c.label}
    </Sticker>
  )
}
