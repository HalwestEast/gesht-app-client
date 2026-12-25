import { useEffect, useRef, useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { PencilEdit01Icon, PlusSignIcon } from '@hugeicons/core-free-icons'
import { LinkedText } from './LinkedText'
import type { KeyboardEvent, ReactNode } from 'react'
import type {
  ResponsibilityType,
  TripResponsibility,
} from '@/hooks/api/Useresponsibilities'
import { SmoothHeight } from '@/components/motion/SmoothHeight'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import {
  MAX_NOTE_LENGTH,
  useUpdateResponsibility,
} from '@/hooks/api/Useresponsibilities'
import { cn } from '@/lib/utils'

/** What could be in the note of each role */
const NOTE_EXAMPLES: Record<ResponsibilityType, string> = {
  driver: 'e.g. Blue Toyota Corolla, seats 5',
  navigator: 'e.g. Will use Google Maps offline',
  housing: 'e.g. Airbnb in Duhok, check-in at 3pm',
  meal_planner: 'e.g. Planning BBQ on Day 1, restaurant on Day 2',
  cooking: 'e.g. Will cook breakfast each morning',
  groceries: 'e.g. Snacks, water, bread, cheese, fruits',
  budget_tracker: 'e.g. Using a shared spreadsheet',
  expense_splitter: 'e.g. Will use Splitwise',
  trip_organizer: 'e.g. Point of contact for all questions',
  itinerary_planner: 'e.g. Day-by-day plan shared on WhatsApp',
  activity_booker: 'e.g. Booking the waterfall hike tickets',
  photographer: 'e.g. Bringing DSLR + drone',
  group_communicator: 'e.g. Managing the WhatsApp group',
  other: 'Add a note',
}

/** The counter shows when this many characters are left */
const ALMOST_FULL = 100

/**
 * One role of one person, with its note underneath. `children` is the line
 * above the note: the role in one view, the person in the other.
 */
export function RoleItem({
  role,
  canEditNote,
  children,
}: {
  role: TripResponsibility
  canEditNote: boolean
  children: ReactNode
}) {
  // The text you're writing, or null when you aren't
  const [draft, setDraft] = useState<string | null>(null)
  const ref = useRef<HTMLDivElement>(null)
  const updateNote = useUpdateResponsibility({
    tripId: role.tripId,
    person: role.user,
    responsibility: role.responsibility,
  })

  const isEditing = draft !== null

  const stopEditing = () => {
    setDraft(null)
    // With the keyboard you carry on from the button that opened the note
    requestAnimationFrame(() => {
      ref.current
        ?.querySelector<HTMLElement>('[data-note-button]')
        ?.focus({ preventScroll: true })
    })
  }

  const handleSave = (text: string) => {
    const notes = text.trim() || null
    stopEditing()
    if (notes === role.notes) return

    updateNote.mutate(
      { role, notes },
      {
        // Give your text back, unless you're already writing something new
        onError: () => setDraft((current) => current ?? text),
      },
    )
  }

  return (
    <div ref={ref}>
      <div className="flex min-h-10 items-center gap-2">
        {children}
        {canEditNote && !isEditing && !role.notes && (
          <Button
            variant="ghost"
            data-note-button
            className="h-10 shrink-0 gap-1 rounded-full px-2.5 text-xs text-ink/60 hover:text-ink has-[>svg]:px-2.5"
            onClick={() => setDraft('')}
          >
            <HugeiconsIcon
              icon={PlusSignIcon}
              strokeWidth={2.5}
              className="size-3 motion-safe:group-hover/button:rotate-90"
            />
            Add note
          </Button>
        )}
      </div>

      <SmoothHeight open={isEditing || role.notes !== null}>
        <div className="pt-0.5 pb-2">
          <div className="rounded-2xl border border-ink/15 bg-yellow-50">
            {isEditing ? (
              <NoteForm
                draft={draft}
                onChange={setDraft}
                example={NOTE_EXAMPLES[role.responsibility]}
                onSave={() => handleSave(draft)}
                onCancel={stopEditing}
              />
            ) : (
              <div className="flex items-start gap-1">
                <p
                  dir="auto"
                  className="min-w-0 flex-1 px-3 py-2.5 text-sm leading-5 whitespace-pre-wrap text-ink/80 wrap-break-word"
                >
                  <LinkedText>{role.notes ?? ''}</LinkedText>
                </p>
                {canEditNote && (
                  <Button
                    variant="ghost"
                    size="icon-lg"
                    data-note-button
                    aria-label="Edit note"
                    className="rounded-full text-ink/60 hover:text-ink"
                    onClick={() => setDraft(role.notes ?? '')}
                  >
                    <HugeiconsIcon
                      icon={PencilEdit01Icon}
                      strokeWidth={2}
                      className="motion-safe:group-hover/button:-rotate-12"
                    />
                  </Button>
                )}
              </div>
            )}
          </div>
        </div>
      </SmoothHeight>
    </div>
  )
}

function NoteForm({
  draft,
  onChange,
  example,
  onSave,
  onCancel,
}: {
  draft: string
  onChange: (text: string) => void
  example: string
  onSave: () => void
  onCancel: () => void
}) {
  const { length } = draft
  const isTooLong = length > MAX_NOTE_LENGTH

  // Start at the end of the text, not in front of it
  const boxRef = useRef<HTMLTextAreaElement>(null)
  useEffect(() => {
    const end = boxRef.current?.value.length ?? 0
    boxRef.current?.setSelectionRange(end, end)
  }, [])

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') onCancel()
    if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
      event.preventDefault()
      if (!isTooLong) onSave()
    }
  }

  return (
    <div className="animate-in p-2.5 duration-300 fade-in">
      <Textarea
        ref={boxRef}
        autoFocus
        dir="auto"
        aria-label="Note"
        aria-invalid={isTooLong}
        value={draft}
        placeholder={example}
        className="min-h-20 resize-none"
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={handleKeyDown}
      />
      <div className="mt-2.5 flex items-center justify-end gap-2">
        {length > MAX_NOTE_LENGTH - ALMOST_FULL && (
          <span
            className={cn(
              'me-auto ps-1 text-xs font-bold tabular-nums',
              isTooLong ? 'text-rose-700' : 'text-ink/60',
            )}
          >
            {length}/{MAX_NOTE_LENGTH}
          </span>
        )}
        <Button variant="outline" className="h-10" onClick={onCancel}>
          Cancel
        </Button>
        <Button className="h-10 min-w-20" onClick={onSave} disabled={isTooLong}>
          Save
        </Button>
      </div>
    </div>
  )
}
