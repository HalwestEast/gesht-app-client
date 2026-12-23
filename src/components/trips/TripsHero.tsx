import type { ReactNode } from 'react'
import { PageHero } from '@/components/pop/PageHero'

/**
 * The header of the trips list (the home page). The loading skeleton shows
 * the same header, so nothing jumps when the trips arrive.
 * `children` fill the hero's side slot: the trip count stickers.
 */
export function TripsHero({ children }: { children?: ReactNode }) {
  return (
    <PageHero
      palette="citrus"
      pattern="diamonds"
      eyebrow="Your trips"
      title="Where to next?"
      description="Trips you're planning, living right now and looking back on."
    >
      {children}
    </PageHero>
  )
}
