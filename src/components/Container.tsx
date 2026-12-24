import { cn } from '@/lib/utils.ts'

/**
 * Centres the page content and gives it side padding. Pages sit on the warm
 * "paper" background set by the layouts; build them out of white pop cards
 * and PageHero banners rather than relying on a frame here.
 */
export function Container({
  children,
  className,
  size = 'default',
  ref,
}: {
  children: React.ReactNode
  className?: string
  /** The column around the page, for the page transition */
  ref?: React.Ref<HTMLDivElement>
  /**
   * `default` grows into a wide column on desktop (same width as the top nav).
   * `narrow` stays phone-sized, for pages like login and sign-up.
   */
  size?: 'default' | 'narrow'
}) {
  return (
    <div className="flex flex-1 justify-center px-4 py-5 sm:px-6 sm:py-8">
      <div
        ref={ref}
        className={cn(
          'flex w-full flex-col gap-6 text-ink',
          "*:[div:not([class*='w-'])]:w-full",
          size === 'narrow' ? 'max-w-lg md:max-w-xl' : 'max-w-5xl',
          className,
        )}
      >
        {children}
      </div>
    </div>
  )
}
