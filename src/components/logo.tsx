import { cn } from '@/lib/utils'

/**
 * The orange "sticker" dot at the end of the wordmark. Its size is in `em`,
 * so it grows and shrinks with the logo's text size.
 */
function BrandDot() {
  return (
    <span
      className="ms-[0.06em] inline-block size-[0.4em] rounded-full border-2 border-ink bg-orange-400"
      aria-hidden="true"
    />
  )
}

/** `className` lets a caller change the text size, e.g. `text-2xl` in the mobile header. */
export default function Logo({ className }: { className?: string }) {
  return (
    <p
      className={cn(
        'text-3xl font-black tracking-tighter text-ink select-none',
        className,
      )}
    >
      gesht
      <BrandDot />
    </p>
  )
}
