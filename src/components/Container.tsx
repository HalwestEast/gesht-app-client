import { cn } from '@/lib/utils.ts'

export function Container({
  children,
  className,
  size = 'default',
}: {
  children: React.ReactNode
  className?: string
  /**
   * `default` grows into a wide column on desktop (same width as the top nav).
   * `narrow` stays phone-sized, for pages like login and sign-up.
   */
  size?: 'default' | 'narrow'
}) {
  return (
    <div className="flex flex-1 justify-center bg-background p-2 sm:p-6">
      <div
        className={cn(
          'w-full flex flex-col',
          size === 'narrow' ? 'max-w-lg md:max-w-xl' : 'max-w-5xl',
        )}
      >
        <div
          className={cn(
            'flex flex-col min-h-full',
            'bg-background text-foreground',
            'rounded-md border border-dashed',
            'gap-6 p-4 sm:p-6',
            "*:[div:not([class*='w-'])]:w-full",
            className,
          )}
        >
          {children}
        </div>
      </div>
    </div>
  )
}
