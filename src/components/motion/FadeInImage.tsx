import { useRef } from 'react'
import type { ComponentProps } from 'react'

import { DURATION, gsap, useGSAP } from '@/lib/motion'

/**
 * An image that fades in when it has loaded, instead of popping up. One the
 * browser already has shows straight away.
 */
export function FadeInImage({
  src,
  alt = '',
  ...props
}: ComponentProps<'img'>) {
  const ref = useRef<HTMLImageElement>(null)

  useGSAP(
    (_, contextSafe) => {
      const image = ref.current
      if (!image || !contextSafe || image.complete) return

      gsap.set(image, { opacity: 0 })
      const show = contextSafe(() => {
        gsap.to(image, {
          opacity: 1,
          duration: DURATION.slow,
          ease: 'none',
          clearProps: 'opacity',
        })
      })
      // Also when it fails, so its `alt` text can be read
      image.addEventListener('load', show, { once: true })
      image.addEventListener('error', show, { once: true })
      return () => {
        image.removeEventListener('load', show)
        image.removeEventListener('error', show)
      }
    },
    { dependencies: [src], revertOnUpdate: true },
  )

  return <img ref={ref} src={src} alt={alt} {...props} />
}
