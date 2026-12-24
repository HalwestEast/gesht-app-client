import { HugeiconsIcon } from '@hugeicons/react'
import { PlusSignIcon } from '@hugeicons/core-free-icons'
import type { ReactNode } from 'react'
import { PageHero } from '@/components/pop/PageHero'
import { Button } from '@/components/ui/button'
import { useOpenCreateTrip } from '@/hooks/useCreateTripModal'

/**
 * The header of the trips list (the home page), with the "Plan a trip"
 * button. The loading skeleton shows the same header, so nothing jumps when
 * the trips arrive. `children` fill the side slot: the trip count stickers.
 */
export function TripsHero({
  children,
  showCreateButton = true,
}: {
  children?: ReactNode
  /** Hidden when the page already shows a bigger "plan your first trip" button */
  showCreateButton?: boolean
}) {
  const openCreateTrip = useOpenCreateTrip()

  return (
    <PageHero
      palette="citrus"
      pattern="topography"
      patternScale={1.25}
      eyebrow="Your trips"
      title="Where to next?"
      description="Plan it, live it, remember it."
    >
      {/* Counts above the button; on phones the button fills the width */}
      <div className="flex flex-col gap-4 sm:items-end">
        {children}
        {showCreateButton && (
          <Button
            type="button"
            size="lg"
            aria-haspopup="dialog"
            onClick={openCreateTrip}
            className="w-full sm:w-auto"
          >
            <HugeiconsIcon icon={PlusSignIcon} size={18} strokeWidth={2.5} />
            Plan a trip
          </Button>
        )}
      </div>
    </PageHero>
  )
}
