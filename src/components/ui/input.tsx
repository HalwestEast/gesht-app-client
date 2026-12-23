import * as React from 'react'

import { cn } from '@/lib/utils'

function Input({ className, type, ...props }: React.ComponentProps<'input'>) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        'file:text-foreground placeholder:text-zinc-400 selection:bg-yellow-200 selection:text-ink dark:bg-input/30 border-ink h-9 w-full min-w-0 rounded-xl border-2 bg-white px-3 py-1 text-base font-medium text-ink transition-[color,box-shadow] outline-none file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm',
        'focus-visible:shadow-pop-sm focus-visible:ring-4 focus-visible:ring-sky-300/60',
        'aria-invalid:ring-rose-200 aria-invalid:border-rose-500',
        className,
      )}
      {...props}
    />
  )
}

export { Input }
