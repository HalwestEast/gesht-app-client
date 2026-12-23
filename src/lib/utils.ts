import { extendTailwindMerge } from 'tailwind-merge'
import { clsx } from 'clsx'
import type { ClassValue } from 'clsx'

// Teach tailwind-merge our custom shadows (see styles.css), so that
// cn('shadow-pop', 'shadow-none') keeps only the last one, like built-in sizes.
const twMerge = extendTailwindMerge({
  extend: { theme: { shadow: ['pop-sm', 'pop', 'pop-lg'] } },
})

export function cn(...inputs: Array<ClassValue>) {
  return twMerge(clsx(...inputs))
}
