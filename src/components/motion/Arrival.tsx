import type { ComponentProps } from 'react'

import { useArrival } from '@/components/motion/pageTransition'

/**
 * Put this around content that takes the place of a loading skeleton, and it
 * fades in. With `items` (a CSS selector) its parts come in one after another.
 *
 *   {isLoading ? <Skeleton /> : <Arrival items="li"><ul>…</ul></Arrival>}
 */
export function Arrival({
  items,
  ...props
}: ComponentProps<'div'> & { items?: string }) {
  const ref = useArrival<HTMLDivElement>((container) =>
    items ? container.querySelectorAll(items) : [container],
  )

  return <div ref={ref} {...props} />
}
