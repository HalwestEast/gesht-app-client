import { formatDates, toTags } from './tripDraft'
import type { Draft } from './tripDraft'
import type { FollowingUser } from '@/hooks/api/useFollowing'
import type { Palette } from '@/lib/palettes'
import { PersonAvatar } from '@/components/trip-sections/PersonAvatar'
import { cn } from '@/lib/utils'

/**
 * A boarding pass that fills in as you answer: the place as a pretend
 * airport code, the trip's name, dates and vibes, and who's coming.
 */
export function TicketPreview({
  draft,
  friends,
  palette,
}: {
  draft: Draft
  /** Everyone you follow; the ones in draft.crew are shown */
  friends: Array<FollowingUser>
  /** The current question's colours, for the stub */
  palette: Palette
}) {
  const title = draft.title.trim()
  const vibes = toTags([...draft.vibes, draft.otherVibes])
  const crew = friends.filter((friend) =>
    draft.crew.includes(String(friend.id)),
  )
  const details = [
    draft.destination.trim(),
    formatDates(draft.startDate, draft.endDate),
    vibes.map((vibe) => `#${vibe}`).join(' '),
  ].filter(Boolean)

  return (
    <div
      role="group"
      aria-label="Your trip so far"
      className="flex min-h-16 items-stretch overflow-hidden rounded-2xl border-2 border-ink bg-white shadow-pop-sm"
    >
      {/* The stub, torn off along the dashed line */}
      <div
        className={cn(
          'flex w-18 shrink-0 flex-col items-center justify-center border-e-2 border-dashed border-ink/40 px-2 transition-colors duration-300',
          palette.soft,
        )}
      >
        <span className="text-[10px] font-extrabold text-ink/60 uppercase">
          To
        </span>
        <span
          dir="auto"
          className="max-w-full truncate text-lg leading-tight font-black text-ink"
        >
          {toStampCode(draft.destination)}
        </span>
      </div>

      <div className="flex min-w-0 flex-1 flex-col justify-center gap-0.5 px-3 py-2">
        <p
          dir="auto"
          className={cn(
            'truncate text-sm font-black',
            title ? 'text-ink' : 'text-ink/40',
          )}
        >
          {title || 'Your next trip'}
        </p>
        <p dir="auto" className="truncate text-xs font-semibold text-ink/60">
          {details.length > 0
            ? details.join(' · ')
            : 'Your answers show up here'}
        </p>
      </div>

      {crew.length > 0 && (
        <div className="flex shrink-0 items-center -space-x-2 pe-3">
          <span className="sr-only">
            {crew.length} {crew.length === 1 ? 'friend' : 'friends'} invited
          </span>
          {crew.slice(0, 3).map((friend) => (
            <span key={friend.id} aria-hidden="true">
              <PersonAvatar
                name={friend.name}
                image={friend.image}
                seed={friend.id}
                size="sm"
              />
            </span>
          ))}
          {crew.length > 3 && (
            <span
              aria-hidden="true"
              className="grid size-7 place-items-center rounded-full border-2 border-ink bg-white text-[10px] font-black text-ink"
            >
              +{crew.length - 3}
            </span>
          )}
        </div>
      )}
    </div>
  )
}

/** "Duhok" → "DUH": a pretend airport code for the ticket stub. */
function toStampCode(place: string): string {
  const letters = Array.from(place.replace(/[^\p{L}]/gu, ''))
  return letters.length > 0
    ? letters.slice(0, 3).join('').toLocaleUpperCase('en-US')
    : '???'
}
