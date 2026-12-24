import { HugeiconsIcon } from '@hugeicons/react'
import {
  ArrowRight02Icon,
  Calendar03Icon,
  PinLocation02Icon,
  PlusSignIcon,
} from '@hugeicons/core-free-icons'
import type { ReactNode } from 'react'
import type { Tag } from '@/hooks/api/getTagsQueryOptions'
import type { Trip } from '@/hooks/api/useGetTrip'
import type { Palette } from '@/lib/palettes'
import { Tags } from '@/components/Tags'
import { Pattern } from '@/components/pop/Pattern'
import { StatusSticker } from '@/components/pop/StatusSticker'
import { Button } from '@/components/ui/button'
import { getTripTheme } from '@/lib/palettes'
import { cn } from '@/lib/utils'
import { getTripLengthDays, getTripMoment } from '@/utils/tripMoment'

/*
 * The top of a trip's page: the trip's card from the home page
 * (components/TripCard.tsx), opened up. Only its cover band is bright:
 *   1. The cover band, exactly like the card's: the trip's colour and the same
 *      part of the pattern, the status sticker and the countdown.
 *   2. The title, place, tags and description on white.
 *   3. A ticket stub with the dates.
 */
export function TripHero({
  trip,
  tags,
  onAddToDiary,
}: {
  trip: Trip
  tags?: Array<Tag>
  /** When given, shows an "Add to diary" button next to the title */
  onAddToDiary?: () => void
}) {
  const { palette, pattern, patternScale } = getTripTheme(trip.id)
  const moment = getTripMoment(trip)
  const hasTags = !!tags && tags.length > 0

  return (
    <section className="overflow-hidden rounded-3xl border-2 border-ink bg-white shadow-pop">
      {/* Cover band: the same as this trip's card on the home page */}
      <div
        className={cn(
          'relative h-32 overflow-hidden border-b-2 border-ink bg-linear-to-br sm:h-36',
          palette.cover,
        )}
      >
        <Pattern
          name={pattern}
          seed={trip.id}
          scale={patternScale}
          className="text-ink/15"
        />
        <div
          aria-hidden="true"
          className="absolute -top-14 -right-12 size-44 rounded-full bg-white/30"
        />
        <div className="relative flex h-full flex-col justify-between p-4 sm:p-5">
          <StatusSticker status={trip.status} />
          <p className="text-ink">
            <span className="block text-4xl leading-none font-black">
              {moment.big}
            </span>
            <span className="mt-1 block text-xs font-extrabold uppercase">
              {moment.small}
            </span>
          </p>
        </div>
      </div>

      {/* Title, place, tags and description */}
      <div className="space-y-3 p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h1
            dir="auto"
            className="min-w-0 text-3xl leading-tight font-black text-balance wrap-break-word text-ink sm:text-4xl"
          >
            {trip.title}
          </h1>
          {onAddToDiary && (
            <Button
              variant="outline"
              onClick={onAddToDiary}
              className="h-10 shrink-0"
            >
              <HugeiconsIcon icon={PlusSignIcon} size={16} strokeWidth={2.5} />
              Add to diary
            </Button>
          )}
        </div>

        {trip.destination && (
          // dir="auto" on the whole row, so the pin moves to the right of a
          // Kurdish or Arabic place name
          <p
            dir="auto"
            className="flex items-center gap-1.5 text-sm font-semibold text-ink/70"
          >
            <HugeiconsIcon
              icon={PinLocation02Icon}
              size={15}
              strokeWidth={2.5}
              className="shrink-0"
            />
            <span className="min-w-0 wrap-break-word">{trip.destination}</span>
          </p>
        )}

        {hasTags && <Tags tags={tags} />}

        {trip.description && (
          <p
            dir="auto"
            className="text-sm leading-relaxed whitespace-pre-line text-ink/70 sm:text-base"
          >
            {trip.description}
          </p>
        )}
      </div>

      {/* Ticket divider: the stub below "tears off" along this line */}
      <div
        aria-hidden="true"
        className="mx-5 border-t-2 border-dashed border-ink/20 sm:mx-6"
      />
      <TicketStub
        startDate={trip.startDate}
        endDate={trip.endDate}
        palette={palette}
      />
    </section>
  )
}

function formatDay(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  })
}

/**
 * The dates as a ticket stub: START -> END | DURATION.
 * Trips without dates show "Dates TBD" instead.
 */
function TicketStub({
  startDate,
  endDate,
  palette,
}: {
  startDate: string | null
  endDate: string | null
  palette: Palette
}) {
  if (!startDate) {
    return (
      <div className="flex items-center gap-3 px-5 py-4 sm:px-6">
        <span
          className={cn(
            'flex size-9 shrink-0 items-center justify-center rounded-full border border-ink/15 text-ink',
            palette.soft,
          )}
        >
          <HugeiconsIcon icon={Calendar03Icon} size={17} strokeWidth={2.5} />
        </span>
        <p className="text-lg font-black text-ink uppercase">Dates TBD</p>
      </div>
    )
  }

  const days = getTripLengthDays(startDate, endDate)

  return (
    // divide-x draws the dashed lines between the columns (on logical sides,
    // so it also works right-to-left)
    <dl className="flex divide-x-2 divide-dashed divide-ink/15 px-1 py-4">
      <StubItem label="Start">
        <StubValue small={new Date(startDate).getFullYear()}>
          {formatDay(startDate)}
        </StubValue>
      </StubItem>

      <StubItem label="End">
        {/* Small arrow sitting on the dashed line between START and END */}
        <span
          aria-hidden="true"
          className={cn(
            'absolute top-1/2 -start-2.5 flex size-5 -translate-y-1/2 items-center justify-center rounded-full border border-ink/15 text-ink',
            palette.soft,
          )}
        >
          <HugeiconsIcon
            icon={ArrowRight02Icon}
            size={11}
            strokeWidth={3}
            className="rtl:rotate-180"
          />
        </span>
        {endDate ? (
          <StubValue small={new Date(endDate).getFullYear()}>
            {formatDay(endDate)}
          </StubValue>
        ) : (
          <StubValue>TBD</StubValue>
        )}
      </StubItem>

      {days !== null && (
        <StubItem label="Duration">
          <StubValue small={days === 1 ? 'day' : 'days'}>{days}</StubValue>
        </StubItem>
      )}
    </dl>
  )
}

/** One column of the stub: a small uppercase label over a big value. */
function StubItem({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="relative min-w-0 flex-1 px-4 sm:px-5">
      <dt className="text-[11px] font-extrabold text-ink/60 uppercase">
        {label}
      </dt>
      <dd className="mt-1">{children}</dd>
    </div>
  )
}

/** A value with an optional small word after it: "DEC 21 2026", "6 days". */
function StubValue({
  children,
  small,
}: {
  children: ReactNode
  small?: ReactNode
}) {
  return (
    // flex-wrap lets the small word drop below the value on narrow phones
    <span className="flex flex-wrap items-baseline gap-x-1.5">
      <span className="text-lg leading-tight font-black text-ink uppercase sm:text-xl">
        {children}
      </span>
      {small && <span className="text-xs font-bold text-ink/60">{small}</span>}
    </span>
  )
}
