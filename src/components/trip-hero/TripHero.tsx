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
 * The top of a trip's page: a big version of the trip's card on the home page
 * (components/TripCard.tsx), in the same colour and pattern (getTripTheme).
 *   1. A bright "postcard" cover: status sticker, a countdown stamp, the title,
 *      the place, the tags and (for finished trips) the "Add to diary" button.
 *   2. The description.
 *   3. A boarding-pass stub with the dates.
 */
export function TripHero({
  trip,
  tags,
  onAddToDiary,
}: {
  trip: Trip
  tags?: Array<Tag>
  /** When given, the cover shows an "Add to diary" button */
  onAddToDiary?: () => void
}) {
  const { palette, pattern } = getTripTheme(trip.id)
  const moment = getTripMoment(trip)
  const hasTags = !!tags && tags.length > 0

  return (
    <section className="overflow-hidden rounded-3xl border-2 border-ink bg-white shadow-pop">
      {/* Cover: the trip's colour and pattern, with two soft "suns" for depth */}
      <div
        className={cn(
          'relative overflow-hidden border-b-2 border-ink bg-linear-to-br',
          palette.cover,
        )}
      >
        <Pattern name={pattern} className="text-ink/15" />
        <div
          aria-hidden="true"
          className="absolute -top-24 -right-20 size-72 rounded-full bg-white/30 sm:-top-32 sm:size-96"
        />
        <div
          aria-hidden="true"
          className="absolute -bottom-24 -left-16 size-56 rounded-full bg-white/20"
        />

        <div className="relative flex flex-col gap-6 p-5 sm:gap-8 sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <StatusSticker status={trip.status} />
            <CountdownStamp big={moment.big} small={moment.small} />
          </div>

          <div className="space-y-3">
            <h1
              dir="auto"
              className="text-4xl leading-[1.05] font-black tracking-tight text-balance wrap-break-word text-ink sm:text-5xl md:text-6xl"
            >
              {trip.title}
            </h1>
            {trip.destination && (
              // dir="auto" on the whole row, so the pin moves to the right
              // of a Kurdish or Arabic place name
              <p
                dir="auto"
                className="flex items-center gap-1.5 text-base font-extrabold text-ink sm:text-lg"
              >
                <HugeiconsIcon
                  icon={PinLocation02Icon}
                  size={18}
                  strokeWidth={2.5}
                  className="shrink-0"
                />
                <span className="min-w-0 wrap-break-word">
                  {trip.destination}
                </span>
              </p>
            )}
          </div>

          {(hasTags || onAddToDiary) && (
            <div className="flex flex-wrap items-center gap-4">
              {hasTags && <Tags tags={tags} />}
              {onAddToDiary && (
                // Full width on phones; pushed to the far side on bigger screens
                <Button
                  onClick={onAddToDiary}
                  className="h-11 w-full px-5 sm:ms-auto sm:w-auto"
                >
                  <HugeiconsIcon
                    icon={PlusSignIcon}
                    size={16}
                    strokeWidth={2.5}
                  />
                  Add to diary
                </Button>
              )}
            </div>
          )}
        </div>
      </div>

      {trip.description && (
        <>
          <p
            dir="auto"
            className="p-5 text-base leading-relaxed whitespace-pre-line text-ink/80 sm:px-8 sm:py-6 sm:text-lg"
          >
            {trip.description}
          </p>
          {/* Ticket divider: the stub below "tears off" along this line */}
          <div
            aria-hidden="true"
            className="mx-5 border-t-2 border-dashed border-ink/20 sm:mx-8"
          />
        </>
      )}

      <TicketStub
        startDate={trip.startDate}
        endDate={trip.endDate}
        palette={palette}
      />
    </section>
  )
}

/** The countdown ("12 days to go"), styled like a postage stamp on the postcard. */
function CountdownStamp({ big, small }: { big: string; small: string }) {
  return (
    <div className="shrink-0 rotate-3 rounded-2xl border-2 border-ink bg-white p-1 shadow-pop">
      {/* Dashed inner frame, like the perforated edge of a stamp */}
      <p className="rounded-xl border-2 border-dashed border-ink/25 px-3 py-2 text-center text-ink sm:px-5 sm:py-3">
        <span className="block text-3xl leading-none font-black tracking-tight sm:text-5xl">
          {big}
        </span>
        <span className="mt-1 block text-[11px] font-extrabold tracking-widest text-ink/70 uppercase">
          {small}
        </span>
      </p>
    </div>
  )
}

function formatDay(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  })
}

/**
 * The dates as a boarding-pass stub: START -> END | DURATION.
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
      <div className="flex items-center gap-3 px-5 py-4 sm:px-8 sm:py-5">
        <span
          className={cn(
            'flex size-10 shrink-0 items-center justify-center rounded-full border-2 border-ink text-ink',
            palette.soft,
          )}
        >
          <HugeiconsIcon icon={Calendar03Icon} size={18} strokeWidth={2.5} />
        </span>
        <p className="text-xl font-black tracking-tight text-ink uppercase">
          Dates TBD
        </p>
      </div>
    )
  }

  const days = getTripLengthDays(startDate, endDate)

  return (
    // divide-x draws the dashed lines between the columns (on logical sides,
    // so it also works right-to-left)
    <dl className="flex divide-x-2 divide-dashed divide-ink/20 px-1 py-4 sm:px-2 sm:py-5">
      <StubItem label="Start">
        <StubValue small={new Date(startDate).getFullYear()}>
          {formatDay(startDate)}
        </StubValue>
      </StubItem>

      <StubItem label="End">
        {/* Arrow badge sitting on the dashed line between START and END */}
        <span
          aria-hidden="true"
          className={cn(
            'absolute top-1/2 -start-2.5 flex size-5 -translate-y-1/2 items-center justify-center rounded-full border-2 border-ink text-ink sm:-start-3 sm:size-6',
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
    <div className="relative min-w-0 flex-1 px-4 sm:px-6">
      <dt className="text-[11px] font-extrabold tracking-widest text-ink/60 uppercase">
        {label}
      </dt>
      <dd className="mt-1">{children}</dd>
    </div>
  )
}

/** A big value with an optional small word after it: "DEC 21 2026", "6 days". */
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
      <span className="text-xl leading-tight font-black tracking-tight text-ink uppercase sm:text-3xl">
        {children}
      </span>
      {small && <span className="text-xs font-bold text-ink/60">{small}</span>}
    </span>
  )
}
