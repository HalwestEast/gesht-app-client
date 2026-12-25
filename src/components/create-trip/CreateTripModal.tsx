import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { toast } from 'sonner'
import { ArrowLeft, ArrowRight, CircleAlert, PlaneTakeoff } from 'lucide-react'
import { StepHeader } from './StepHeader'
import {
  FRIEND_FILTER_FROM,
  POPULAR_DESTINATIONS,
  STEPS,
  VIBES,
  getStep,
} from './steps'
import { TicketPreview } from './TicketPreview'
import {
  CLEARED_WHEN_SKIPPED,
  EMPTY_DRAFT,
  addDays,
  formatDay,
  toISODate,
  toTags,
} from './tripDraft'
import type { FormEvent, ReactNode, RefObject } from 'react'
import type { QuestionnaireItemStatus } from '@shadcn/react/questionnaire'
import type { StepName } from './steps'
import type { Draft } from './tripDraft'
import type { FollowingUser } from '@/hooks/api/useFollowing'
import type { Trip } from '@/hooks/api/useGetTrip'
import { slideIn } from '@/components/motion/slideIn'
import { SmoothHeight } from '@/components/motion/SmoothHeight'
import { PersonAvatar } from '@/components/trip-sections/PersonAvatar'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import {
  Questionnaire,
  QuestionnaireActions,
  QuestionnaireChoice,
  QuestionnaireChoiceDescription,
  QuestionnaireChoices,
  QuestionnaireDescription,
  QuestionnaireError,
  QuestionnaireInput,
  QuestionnaireItem,
  QuestionnaireNext,
  QuestionnairePrevious,
  QuestionnaireSkip,
  QuestionnaireSubmit,
  QuestionnaireTitle,
} from '@/components/ui/questionnaire'
import { Skeleton } from '@/components/ui/skeleton'
import { useCreateTrip } from '@/hooks/api/useCreateTrip'
import { useFollowing } from '@/hooks/api/useFollowing'
import { useUpdateTripTags } from '@/hooks/api/useUpdateTripTags'
import { normalizeSearchText } from '@/hooks/api/useUserSearch'
import {
  useCloseCreateTrip,
  useIsCreateTripOpen,
} from '@/hooks/useCreateTripModal'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { useGSAP } from '@/lib/motion'
import { getPalette } from '@/lib/palettes'
import { cn } from '@/lib/utils'

/*
 * "New trip": a modal that asks one question at a time, built with the
 * shadcn Questionnaire (components/ui/questionnaire.tsx).
 *
 * How the Questionnaire works, in short:
 * - <Questionnaire> is a real <form>. It shows one <QuestionnaireItem> (one
 *   question) at a time and remembers which one is showing.
 * - An item is answered by its <QuestionnaireChoice>s (radio buttons, or
 *   checkboxes when the item has `multiple`) and its <QuestionnaireInput>
 *   (a typed answer). Each answer is sent under the item's `name`.
 * - "Next" only moves on once the question is answered. Items that aren't
 *   `required` also get a "Skip" button; a skipped item sends nothing.
 * - On the last question, Submit (or Skip) submits the form. We read the
 *   answers with `new FormData(form)` in handleSubmit.
 *
 * The modal opens with `?newTrip=true` in the address (see
 * hooks/useCreateTripModal.ts), so it works on top of any page.
 */

/** Next and Submit look paler until the question has an answer */
const PALE_UNTIL_ANSWERED = 'data-[status=unanswered]:opacity-60'

// When only the return date is wrong, the questionnaire still marks every
// answer in the dates question as invalid. This keeps the start-day answers
// in their normal colours, so only the "End date" box turns red.
const NOT_THE_PROBLEM =
  'data-invalid:border-ink aria-invalid:border-ink aria-invalid:ring-sky-300/60'

// ── The modal ───────────────────────────────────────────────────────────────

export function CreateTripModal() {
  const isOpen = useIsCreateTripOpen()
  const closeModal = useCloseCreateTrip()
  // Kept up to date by the questionnaire inside, which starts fresh every
  // time the modal opens (the dialog unmounts its content when closed)
  const guard = useRef({ hasAnswers: false, isSaving: false })

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) closeModal()
      }}
    >
      <DialogContent
        showCloseButton={false}
        className={cn(
          'flex max-h-[calc(100dvh-1.5rem)] flex-col gap-0 overflow-hidden bg-white p-0 md:max-h-[min(46rem,calc(100dvh-4rem))] md:max-w-xl',
          // The card hangs from a fixed line instead of being centred, so it
          // doesn't jump up and down as questions get taller or shorter. On
          // phones the line is at the very top, so the keyboard never covers
          // the question. On computers it's where the tallest card (46rem)
          // would start if it were centred.
          'top-[max(0.75rem,env(safe-area-inset-top))] bottom-auto md:top-[max(2rem,calc(50dvh-23rem))]',
        )}
        // A stray click outside shouldn't throw away answers you've typed;
        // the X and the Escape key still close it
        onInteractOutside={(event) => {
          if (guard.current.hasAnswers || guard.current.isSaving) {
            event.preventDefault()
          }
        }}
        onEscapeKeyDown={(event) => {
          if (guard.current.isSaving) event.preventDefault()
        }}
      >
        <TripQuestionnaire
          onGuardChange={(next) => {
            guard.current = next
          }}
        />
      </DialogContent>
    </Dialog>
  )
}

function TripQuestionnaire({
  onGuardChange,
}: {
  onGuardChange: (guard: { hasAnswers: boolean; isSaving: boolean }) => void
}) {
  const navigate = useNavigate()
  const createTrip = useCreateTrip()
  const updateTags = useUpdateTripTags()
  const following = useFollowing()
  // A mouse or trackpad means a computer, and so almost always a keyboard.
  // Then letter keys (A, B, C…) pick answers and Enter always moves on.
  // Phones and tablets get neither.
  const usesKeyboard = useMediaQuery('(hover: hover) and (pointer: fine)')

  const formRef = useRef<HTMLFormElement>(null)
  const nextButtonRef = useRef<HTMLButtonElement>(null)
  const [active, setActive] = useState<StepName>('title')
  useQuestionAnimation(formRef, active)
  const [draft, setDraft] = useState<Draft>(EMPTY_DRAFT)
  const [statuses, setStatuses] = useState<
    Partial<Record<StepName, QuestionnaireItemStatus>>
  >({})
  const [friendQuery, setFriendQuery] = useState('')
  // Worked out once, so the quick picks don't change while the modal is open
  const [days] = useState(() => {
    const today = new Date()
    return { today: toISODate(today), tomorrow: toISODate(addDays(today, 1)) }
  })

  const friends = useMemo(
    () => following.data?.map((follow) => follow.followingUser) ?? [],
    [following.data],
  )

  // The questions and their choices, in order. The questionnaire uses this
  // list for the progress and the letter shortcuts, and in development it
  // warns in the console if it doesn't match the items rendered below.
  const items = useMemo(() => {
    const choices: Partial<Record<StepName, Array<string>>> = {
      destination: POPULAR_DESTINATIONS,
      when: [days.today, days.tomorrow],
      vibe: VIBES.map((vibe) => vibe.value),
      crew: friends.map((friend) => String(friend.id)),
    }
    return STEPS.map((step) => ({
      name: step.name,
      required: step.required ?? false,
      choices: choices[step.name]?.map((value) => ({ value })),
    }))
  }, [days, friends])

  // On from the moment "Create trip" is pressed until the modal closes. The
  // modal stays on screen for a moment after saving, while the new trip's
  // page loads, and everything must stay disabled until then, or a second
  // click could create the trip twice.
  const [isSaving, setIsSaving] = useState(false)
  const hasAnswers = Object.values(draft).some((value) => value.length > 0)
  const endsBeforeStart =
    draft.startDate !== '' &&
    draft.endDate !== '' &&
    draft.endDate < draft.startDate

  useEffect(() => {
    onGuardChange({ hasAnswers, isSaving })
  }, [onGuardChange, hasAnswers, isSaving])

  // Start with the cursor in the trip name box
  useEffect(() => {
    focusTypingBox(formRef.current)
  }, [])

  const update = (changes: Partial<Draft>) =>
    setDraft((prev) => ({ ...prev, ...changes }))

  /** Adds a picked tag or friend to our copy, or takes it off */
  const toggle = (list: 'vibes' | 'crew', value: string, add: boolean) =>
    setDraft((prev) => ({
      ...prev,
      [list]: add
        ? [...prev[list], value]
        : prev[list].filter((item) => item !== value),
    }))

  function handleItemChange(name: string) {
    setActive(name as StepName)
    // The questionnaire focuses the new question. On typing steps, put the
    // cursor straight in the box (after the new question is on screen).
    requestAnimationFrame(() => focusTypingBox(formRef.current))
  }

  function handleStatusChange(step: StepName) {
    return (status: QuestionnaireItemStatus) => {
      setStatuses((prev) => ({ ...prev, [step]: status }))
      if (status === 'skipped') update(CLEARED_WHEN_SKIPPED[step])
    }
  }

  // The questionnaire only calls this once every question is answered or
  // skipped, so the answers here are complete
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSaving) return
    setIsSaving(true)

    const answers = new FormData(event.currentTarget)
    const text = (name: StepName) => String(answers.get(name) ?? '').trim()
    const startDate = text('when')

    let trip: Trip
    try {
      trip = await createTrip.mutateAsync({
        // The two required answers come from our copy (what the ticket shows),
        // not the form. The questionnaire only gives a typed box its `name`
        // while it counts it as the answer, and on the live site the name
        // was sometimes missing from the form, which the API rejects. They
        // can't be skipped, so our copy is always the real answer.
        title: draft.title.trim(),
        destination: draft.destination.trim(),
        description: text('description'),
        startDate,
        // The return date is a plain date box, not a questionnaire answer
        endDate: startDate ? draft.endDate : '',
        invitedMembers: answers.getAll('crew').map(String),
      })
    } catch {
      setIsSaving(false) // let them try again
      toast.error("Couldn't create the trip. Try again.", {
        position: 'bottom-center',
      })
      return
    }

    const tags = toTags(answers.getAll('vibe').map(String))
    if (tags.length > 0) {
      try {
        await updateTags.mutateAsync({ tripId: String(trip.id), tags })
      } catch {
        toast.error(
          'Trip created, but without its tags. Add them on its page.',
          { position: 'bottom-center' },
        )
      }
    }

    toast.success('Trip created', { position: 'bottom-center' })
    // Replace the modal's place in the history, so Back from the new trip
    // returns to the page you started on
    await navigate({
      to: '/trips/$id',
      params: { id: String(trip.id) },
      replace: true,
    })
  }

  const step = getStep(active)
  const palette = getPalette(step.palette)
  const shownFriends = friends.filter((friend) =>
    matchesFriend(friend, friendQuery),
  )

  return (
    <Questionnaire
      ref={formRef}
      items={items}
      onItemChange={handleItemChange}
      onSubmit={handleSubmit}
      shortcuts={usesKeyboard ? 'letters' : undefined}
      className="min-h-0 flex-1 gap-0"
    >
      <StepHeader step={step} statuses={statuses} isSaving={isSaving} />

      {/* The question. It scrolls on its own if it's taller than the screen,
          so the buttons below always stay in view. */}
      <div className="min-h-0 flex-1 overflow-y-auto px-5 py-6 sm:px-6">
        {/* Follows the height of each question */}
        <SmoothHeight>
          {/* 1. Name (required) */}
          <QuestionnaireItem
            name="title"
            required
            onStatusChange={handleStatusChange('title')}
          >
            <QuestionnaireTitle>Trip name</QuestionnaireTitle>
            <QuestionnaireDescription>
              You can change it later.
            </QuestionnaireDescription>
            <QuestionnaireInput
              data-autofocus
              aria-label="Trip name"
              placeholder="e.g. Weekend in the mountains"
              autoComplete="off"
              dir="auto"
              value={draft.title}
              onChange={(e) => update({ title: e.target.value })}
            />
            {usesKeyboard && (
              <p className="text-xs font-semibold text-ink/50">
                Press Enter to continue
              </p>
            )}
            <QuestionnaireError>
              <ErrorIcon />
              Enter a name.
            </QuestionnaireError>
          </QuestionnaireItem>

          {/* 2. Place (required): a quick pick, or type your own */}
          <QuestionnaireItem
            name="destination"
            required
            onStatusChange={handleStatusChange('destination')}
          >
            <QuestionnaireTitle>Where to?</QuestionnaireTitle>
            <QuestionnaireDescription>
              Pick a place or type your own.
            </QuestionnaireDescription>
            <QuestionnaireChoices className="flex flex-wrap">
              {POPULAR_DESTINATIONS.map((place) => (
                <QuestionnaireChoice
                  key={place}
                  value={place}
                  className={cn(
                    'rounded-full py-2',
                    getStep('destination').checkedClass,
                  )}
                  onChange={(e) => {
                    // Choosing a place clears the "Other place" box
                    if (e.target.checked) {
                      update({ destination: place, otherDestination: '' })
                    }
                  }}
                >
                  {place}
                </QuestionnaireChoice>
              ))}
            </QuestionnaireChoices>
            {/* Typing here un-picks the quick pick: it's one answer or the other */}
            <QuestionnaireInput
              aria-label="Other place"
              placeholder="Other place"
              autoComplete="off"
              dir="auto"
              value={draft.otherDestination}
              onChange={(e) =>
                update({
                  destination: e.target.value,
                  otherDestination: e.target.value,
                })
              }
            />
            <QuestionnaireError>
              <ErrorIcon />
              Pick or type a place.
            </QuestionnaireError>
          </QuestionnaireItem>

          {/* 3. Dates (optional): the start, then (if you know it) the end */}
          <QuestionnaireItem
            name="when"
            // Our own check on top of the questionnaire's: a return date
            // before the start date blocks Next and shows the message below
            invalid={endsBeforeStart}
            onStatusChange={handleStatusChange('when')}
          >
            <QuestionnaireTitle>Start date</QuestionnaireTitle>
            <QuestionnaireChoices className="grid-cols-2">
              {[
                { label: 'Today', date: days.today },
                { label: 'Tomorrow', date: days.tomorrow },
              ].map(({ label, date }) => (
                <QuestionnaireChoice
                  key={date}
                  value={date}
                  className={cn(endsBeforeStart && NOT_THE_PROBLEM)}
                  onChange={(e) => {
                    if (e.target.checked) {
                      update({ startDate: date, pickedStartDate: '' })
                    }
                  }}
                >
                  {label}
                  <QuestionnaireChoiceDescription>
                    {formatDay(date)}
                  </QuestionnaireChoiceDescription>
                </QuestionnaireChoice>
              ))}
            </QuestionnaireChoices>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-extrabold text-ink/70">
                  Other date
                </span>
                <QuestionnaireInput
                  type="date"
                  className={cn(
                    'cursor-pointer',
                    endsBeforeStart && NOT_THE_PROBLEM,
                  )}
                  value={draft.pickedStartDate}
                  onChange={(e) =>
                    update({
                      startDate: e.target.value,
                      pickedStartDate: e.target.value,
                    })
                  }
                />
              </label>
              {/* A plain date box, shown once you've picked a start day. It
                  isn't a questionnaire answer, so Enter is handled here. */}
              {draft.startDate && (
                <label className="flex animate-in flex-col gap-1.5 duration-300 fade-in">
                  <span className="text-xs font-extrabold text-ink/70">
                    End date (optional)
                  </span>
                  <Input
                    type="date"
                    min={draft.startDate}
                    className="h-11 cursor-pointer"
                    aria-invalid={endsBeforeStart || undefined}
                    value={draft.endDate}
                    onChange={(e) => update({ endDate: e.target.value })}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault()
                        nextButtonRef.current?.click()
                      }
                    }}
                  />
                </label>
              )}
            </div>
            <QuestionnaireError>
              <ErrorIcon />
              {endsBeforeStart
                ? 'The end date is before the start date.'
                : 'Pick a date, or tap “No dates yet”.'}
            </QuestionnaireError>
          </QuestionnaireItem>

          {/* 4. Tags (optional, as many as you like) */}
          <QuestionnaireItem
            name="vibe"
            multiple
            onStatusChange={handleStatusChange('vibe')}
          >
            <QuestionnaireTitle>Tags</QuestionnaireTitle>
            <QuestionnaireDescription>
              Pick as many as you like.
            </QuestionnaireDescription>
            <QuestionnaireChoices className="flex flex-wrap">
              {VIBES.map((vibe) => (
                <QuestionnaireChoice
                  key={vibe.value}
                  value={vibe.value}
                  className={cn(
                    'rounded-full py-2',
                    getStep('vibe').checkedClass,
                  )}
                  onChange={(e) =>
                    toggle('vibes', vibe.value, e.target.checked)
                  }
                >
                  {vibe.label}
                </QuestionnaireChoice>
              ))}
            </QuestionnaireChoices>
            <QuestionnaireInput
              aria-label="Other tags, separated by commas"
              placeholder="Other tags, separated by commas"
              autoComplete="off"
              dir="auto"
              value={draft.otherVibes}
              onChange={(e) => update({ otherVibes: e.target.value })}
            />
            <QuestionnaireError>
              <ErrorIcon />
              Pick a tag, or skip.
            </QuestionnaireError>
          </QuestionnaireItem>

          {/* 5. Notes (optional): the trip's description */}
          <QuestionnaireItem
            name="description"
            onStatusChange={handleStatusChange('description')}
          >
            <QuestionnaireTitle>Notes</QuestionnaireTitle>
            <QuestionnaireDescription>
              Plans, what to bring, where to meet.
              {usesKeyboard && ' Shift + Enter starts a new line.'}
            </QuestionnaireDescription>
            <QuestionnaireInput
              data-autofocus
              aria-label="Trip notes"
              placeholder="e.g. Meet at 7:00. Bring water."
              dir="auto"
              className="h-auto min-h-28 resize-none py-2.5"
              value={draft.description}
              onChange={(e) => update({ description: e.target.value })}
              // With a keyboard, Enter goes to the next question like everywhere
              // else and Shift + Enter adds a line. On touch screens the return
              // key adds a line, as people expect (Next is right below). Keeping
              // the key from the questionnaire lets the box add the line.
              onKeyDown={(e) => {
                if (e.key === 'Enter' && (e.shiftKey || !usesKeyboard)) {
                  e.stopPropagation()
                }
              }}
              // `render` swaps the questionnaire's <input> for a <textarea>,
              // keeping everything the questionnaire adds to it
              render={({ type: _type, ...props }) => (
                <textarea {...props} rows={4} />
              )}
            />
            <QuestionnaireError>
              <ErrorIcon />
              Write a note, or skip.
            </QuestionnaireError>
          </QuestionnaireItem>

          {/* 6. Friends (optional, as many as you like): everyone you follow
              can be invited. The last question, so Submit creates the trip and
              Skip ("Just me") creates it without invites. */}
          <QuestionnaireItem
            name="crew"
            multiple
            onStatusChange={handleStatusChange('crew')}
          >
            <QuestionnaireTitle>Invite friends</QuestionnaireTitle>
            <QuestionnaireDescription>
              You can invite more later.
            </QuestionnaireDescription>

            {following.isPending ? (
              <CrewSkeleton />
            ) : friends.length > 0 ? (
              <>
                {friends.length >= FRIEND_FILTER_FROM && (
                  <Input
                    type="search"
                    aria-label="Search friends"
                    placeholder="Search friends"
                    className="h-11"
                    value={friendQuery}
                    onChange={(e) => setFriendQuery(e.target.value)}
                    // Enter in a search box would submit the form
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') e.preventDefault()
                    }}
                  />
                )}
                <QuestionnaireChoices>
                  {friends.map((friend) => (
                    <QuestionnaireChoice
                      key={friend.id}
                      value={String(friend.id)}
                      // Hidden, not removed: a friend you picked stays picked
                      // while the search hides them
                      hidden={!shownFriends.includes(friend)}
                      className={getStep('crew').checkedClass}
                      onChange={(e) =>
                        toggle('crew', String(friend.id), e.target.checked)
                      }
                    >
                      <span className="flex min-w-0 items-center gap-3">
                        {/* The name is written next to it, so screen readers
                            skip the avatar */}
                        <span aria-hidden="true" className="shrink-0">
                          <PersonAvatar
                            name={friend.name}
                            image={friend.image}
                            seed={friend.id}
                          />
                        </span>
                        <span className="min-w-0">
                          <span
                            dir="auto"
                            className="block w-fit max-w-full truncate"
                          >
                            {friend.name}
                          </span>
                          {friend.username && (
                            <span className="block truncate text-xs font-semibold text-ink/60">
                              @{friend.username}
                            </span>
                          )}
                        </span>
                      </span>
                    </QuestionnaireChoice>
                  ))}
                </QuestionnaireChoices>
                {shownFriends.length === 0 && (
                  <CrewNote>
                    No results for “<bdi>{friendQuery}</bdi>”
                  </CrewNote>
                )}
              </>
            ) : following.isError ? (
              <CrewNote>
                Couldn't load your friends. Invite them later on the trip page.
              </CrewNote>
            ) : (
              <CrewNote>
                Not following anyone yet. Invite people later on the trip page.
              </CrewNote>
            )}

            <QuestionnaireError>
              <ErrorIcon />
              Pick a friend, or tap “Just me”.
            </QuestionnaireError>
          </QuestionnaireItem>
        </SmoothHeight>
      </div>

      {/* The ticket that fills in as you answer, then the buttons. The
          dashed line is where you'd tear the ticket off. */}
      <div className="flex shrink-0 flex-col gap-3 border-t-2 border-dashed border-ink/20 px-5 pt-4 pb-5 sm:px-6">
        <TicketPreview draft={draft} friends={friends} palette={palette} />

        <QuestionnaireActions>
          <QuestionnairePrevious disabled={isSaving}>
            <ArrowLeft
              strokeWidth={2.5}
              aria-hidden="true"
              className="motion-safe:group-hover/button:-translate-x-0.5"
            />
            {/* Just the arrow on small phones, so all three buttons fit */}
            <span className="max-sm:sr-only">Back</span>
          </QuestionnairePrevious>
          {/* Only shows on optional questions */}
          <QuestionnaireSkip disabled={isSaving}>
            {step.skipLabel ?? 'Skip'}
          </QuestionnaireSkip>
          <QuestionnaireNext
            ref={nextButtonRef}
            className={PALE_UNTIL_ANSWERED}
          >
            Next
            <ArrowRight
              strokeWidth={2.5}
              aria-hidden="true"
              className="motion-safe:group-hover/button:translate-x-0.5"
            />
          </QuestionnaireNext>
          {/* Only shows on the last question */}
          <QuestionnaireSubmit
            disabled={isSaving}
            className={PALE_UNTIL_ANSWERED}
          >
            <PlaneTakeoff
              strokeWidth={2.5}
              aria-hidden="true"
              // Not on the smallest phones, where the three buttons just fit
              className="max-[21rem]:hidden motion-safe:group-hover/button:translate-x-0.5 motion-safe:group-hover/button:-translate-y-0.5"
            />
            {isSaving ? 'Creating…' : 'Create trip'}
          </QuestionnaireSubmit>
        </QuestionnaireActions>
      </div>
    </Questionnaire>
  )
}

// ── Small pieces ────────────────────────────────────────────────────────────

function ErrorIcon() {
  // The icon means the message doesn't rely on its red colour alone
  return (
    <CircleAlert
      className="size-4 shrink-0"
      strokeWidth={2.5}
      aria-hidden="true"
    />
  )
}

function CrewNote({ children }: { children: ReactNode }) {
  return (
    <p className="rounded-2xl border-2 border-dashed border-ink/25 px-4 py-5 text-center text-sm font-semibold text-ink/70">
      {children}
    </p>
  )
}

function CrewSkeleton() {
  return (
    <div role="status" className="flex flex-col gap-2">
      <span className="sr-only">Loading your friends…</span>
      {[0, 1, 2].map((row) => (
        <div
          key={row}
          className="flex items-center gap-3 rounded-2xl border-2 border-ink/15 px-3 py-2.5"
        >
          <Skeleton className="size-9 rounded-full bg-ink/10" />
          <Skeleton className="h-3.5 w-32 bg-ink/10" />
        </div>
      ))}
    </div>
  )
}

// ── Helpers ─────────────────────────────────────────────────────────────────

/** Each question comes in from the side you're going to, like the tabs. */
function useQuestionAnimation(
  formRef: RefObject<HTMLFormElement | null>,
  active: StepName,
) {
  const shown = useRef(active)

  useGSAP(
    () => {
      if (shown.current === active) return
      const order = STEPS.map((step) => step.name)
      const goesForward = order.indexOf(active) > order.indexOf(shown.current)
      shown.current = active

      slideIn(formRef.current?.querySelector('fieldset[data-active]'), {
        goesForward,
      })
    },
    { dependencies: [active] },
  )
}

/** On typing questions, put the cursor in the box marked data-autofocus. */
function focusTypingBox(form: HTMLFormElement | null) {
  form
    ?.querySelector<HTMLElement>('fieldset[data-active] [data-autofocus]')
    ?.focus()
}

function matchesFriend(friend: FollowingUser, query: string): boolean {
  const search = normalizeSearchText(query).toLowerCase()
  if (!search) return true
  return (
    friend.name.toLowerCase().includes(search) ||
    (friend.username || '').toLowerCase().includes(search)
  )
}
