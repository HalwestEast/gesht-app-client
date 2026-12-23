import * as React from 'react'
import * as CheckboxPrimitive from '@radix-ui/react-checkbox'
import { CheckIcon } from 'lucide-react'

import { cn } from '@/lib/utils'

function Checkbox({
  className,
  ...props
}: React.ComponentProps<typeof CheckboxPrimitive.Root>) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(
        // "Pop" checkbox: a white box with a thick ink outline that turns
        // solid ink with a white tick when checked
        'peer size-5 shrink-0 rounded-md border-2 border-ink bg-white text-white transition-[background-color,box-shadow] outline-none',
        'data-[state=checked]:bg-ink',
        'focus-visible:ring-4 focus-visible:ring-sky-300/70',
        'aria-invalid:border-rose-500 aria-invalid:ring-rose-200',
        'disabled:cursor-not-allowed disabled:opacity-50',
        className,
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator
        data-slot="checkbox-indicator"
        className="grid place-content-center text-current transition-none"
      >
        <CheckIcon className="size-3.5" strokeWidth={3.5} />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  )
}

export { Checkbox }
