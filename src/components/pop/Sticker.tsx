import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

const TONES = {
  white: 'bg-white text-ink',
  yellow: 'bg-yellow-300 text-ink',
  pink: 'bg-pink-300 text-ink',
  sky: 'bg-sky-300 text-ink',
  lime: 'bg-lime-300 text-ink',
  violet: 'bg-violet-300 text-ink',
  ink: 'bg-ink text-white',
} as const

const TILTS = {
  left: '-rotate-3',
  right: 'rotate-2',
  none: '',
} as const

/**
 * A small tilted label that looks like a sticker: for statuses, counts and
 * section labels.  <Sticker tone="yellow" tilt="right">New</Sticker>
 */
export function Sticker({
  tone = 'white',
  tilt = 'left',
  className,
  ...props
}: ComponentProps<'span'> & {
  tone?: keyof typeof TONES
  tilt?: keyof typeof TILTS
}) {
  return (
    <span
      className={cn(
        'inline-flex w-fit items-center gap-1.5 rounded-full border-2 border-ink px-2.5 py-0.5 text-[11px] font-extrabold tracking-wider whitespace-nowrap uppercase shadow-pop-sm',
        TONES[tone],
        TILTS[tilt],
        className,
      )}
      {...props}
    />
  )
}
