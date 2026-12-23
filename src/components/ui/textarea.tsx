import * as React from 'react'

import { cn } from '@/lib/utils'

function Textarea({ className, ...props }: React.ComponentProps<'textarea'>) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        'border-ink placeholder:text-zinc-400 focus-visible:shadow-pop-sm focus-visible:ring-sky-300/60 aria-invalid:ring-rose-200 aria-invalid:border-rose-500 dark:bg-input/30 flex field-sizing-content min-h-16 w-full rounded-xl border-2 bg-white px-3 py-2 text-base font-medium text-ink transition-[color,box-shadow] outline-none focus-visible:ring-4 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm',
        className,
      )}
      {...props}
    />
  )
}

export { Textarea }
