import { cn } from '@/lib/utils.ts'

export function Container({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <div className="flex flex-1 justify-center bg-background p-2 sm:p-6">
      <div className="w-full max-w-lg md:max-w-xl flex flex-col">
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
