import { X } from 'lucide-react'
import { STEPS } from './steps'
import type { QuestionnaireItemStatus } from '@shadcn/react/questionnaire'
import type { Step, StepName } from './steps'
import { Pattern } from '@/components/pop/Pattern'
import { Button } from '@/components/ui/button'
import {
  DialogClose,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog'
import { QuestionnaireProgress } from '@/components/ui/questionnaire'
import { getPalette } from '@/lib/palettes'
import { cn } from '@/lib/utils'

/**
 * The top of the "Plan a trip" modal: a postcard in the current question's
 * colour and pattern, with the progress drawn as a route with a stop for
 * every question.
 */
export function StepHeader({
  step,
  statuses,
  isSaving,
}: {
  step: Step
  /** Which questions were answered or skipped, for the stops behind you */
  statuses: Partial<Record<StepName, QuestionnaireItemStatus>>
  isSaving: boolean
}) {
  const palette = getPalette(step.palette)
  const stepNumber = STEPS.indexOf(step) + 1

  return (
    <div
      className={cn(
        'relative shrink-0 overflow-hidden border-b-2 border-ink bg-linear-to-br px-5 pt-4 pb-4 sm:px-6',
        palette.cover,
      )}
    >
      <Pattern
        name={step.pattern}
        seed={stepNumber}
        scale={step.patternScale}
        className="text-ink/10"
      />

      <div className="relative flex items-center justify-between gap-3">
        <DialogTitle className="inline-flex w-fit -rotate-2 items-center rounded-full border-2 border-ink bg-white px-3 py-1 text-xs font-extrabold text-ink uppercase shadow-pop-sm">
          Plan a trip
        </DialogTitle>
        <DialogClose asChild>
          <Button
            variant="outline"
            size="icon-sm"
            className="rounded-full"
            disabled={isSaving}
          >
            <X strokeWidth={3} aria-hidden="true" />
            <span className="sr-only">Close</span>
          </Button>
        </DialogClose>
      </div>
      <DialogDescription className="sr-only">
        A few quick questions, one at a time. Only the name and the place are
        needed; you can skip the rest.
      </DialogDescription>

      {/* The questionnaire gives the progress its numbers (`state`) and its
          progressbar attributes for screen readers (`props`); `render` lets
          us draw it our own way */}
      <QuestionnaireProgress
        aria-valuetext={`Step ${stepNumber} of ${STEPS.length}: ${step.label}`}
        className="relative mt-4 w-full"
        render={(props, state) => (
          <div {...props}>
            <ol aria-hidden="true" className="flex items-center">
              {STEPS.map((stop, index) => (
                <RouteStop
                  key={stop.name}
                  stop={stop}
                  position={
                    index === state.current - 1
                      ? 'here'
                      : index < state.current - 1
                        ? statuses[stop.name] === 'skipped'
                          ? 'skipped'
                          : 'done'
                        : 'ahead'
                  }
                  isLast={index === STEPS.length - 1}
                />
              ))}
            </ol>
            <p className="mt-2 text-xs font-extrabold text-ink">
              Stop {state.current} of {state.total} · {step.label}
            </p>
          </div>
        )}
      />
    </div>
  )
}

/**
 * One stop on the route: a filled dot once answered, a dashed one if
 * skipped, and a white sticker with the question's icon where you are now.
 */
function RouteStop({
  stop,
  position,
  isLast,
}: {
  stop: Step
  position: 'done' | 'skipped' | 'here' | 'ahead'
  isLast: boolean
}) {
  const Icon = stop.icon
  const travelled = position === 'done' || position === 'skipped'

  return (
    <li className={cn('flex items-center', !isLast && 'flex-1')}>
      {position === 'here' ? (
        <span
          // A new key on every question replays the little pop-in
          key={stop.name}
          className="grid size-9 shrink-0 rotate-3 place-items-center rounded-full border-2 border-ink bg-white text-ink shadow-pop-sm motion-safe:animate-in motion-safe:zoom-in-50 motion-safe:spin-in-12 motion-safe:duration-300"
        >
          <Icon className="size-4" strokeWidth={2.5} />
        </span>
      ) : (
        <span
          className={cn(
            'size-3.5 shrink-0 rounded-full border-2 border-ink',
            position === 'done' && 'bg-ink',
            position === 'skipped' && 'border-dashed bg-white/50',
            position === 'ahead' && 'bg-white',
          )}
        />
      )}
      {!isLast && (
        <span
          className={cn(
            'mx-1 h-0 flex-1 border-t-2',
            travelled ? 'border-ink' : 'border-dashed border-ink/40',
          )}
        />
      )}
    </li>
  )
}
