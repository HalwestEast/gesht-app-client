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
 * The top of the "New trip" modal: a postcard in the current question's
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
        // The colours blend into the next question's
        'relative shrink-0 overflow-hidden border-b-2 border-ink bg-linear-to-br px-5 pt-4 pb-4 transition-colors duration-300 sm:px-6',
        palette.cover,
      )}
    >
      <Pattern
        // A new key on every question fades the new pattern in
        key={step.name}
        name={step.pattern}
        seed={stepNumber}
        scale={step.patternScale}
        className="animate-in text-ink/10 duration-300 fade-in"
      />

      <div className="relative flex items-center justify-between gap-3">
        <DialogTitle className="inline-flex w-fit -rotate-2 items-center rounded-full border-2 border-ink bg-white px-3 py-1 text-xs font-extrabold text-ink uppercase shadow-pop-sm">
          New trip
        </DialogTitle>
        <DialogClose asChild>
          <Button
            variant="outline"
            size="icon-sm"
            className="rounded-full"
            disabled={isSaving}
          >
            <X
              strokeWidth={3}
              className="motion-safe:group-hover/button:rotate-90"
              aria-hidden="true"
            />
            <span className="sr-only">Close</span>
          </Button>
        </DialogClose>
      </div>
      <DialogDescription className="sr-only">
        Only the name and place are required.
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
              Step {state.current} of {state.total} · {step.label}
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
          className="grid size-9 shrink-0 rotate-3 animate-pop-in place-items-center rounded-full border-2 border-ink bg-white text-ink shadow-pop-sm"
        >
          <Icon className="size-4" strokeWidth={2.5} />
        </span>
      ) : (
        <span
          className={cn(
            'size-3.5 shrink-0 rounded-full border-2 border-ink transition-colors duration-300',
            position === 'done' && 'bg-ink',
            position === 'skipped' && 'border-dashed bg-white/50',
            position === 'ahead' && 'bg-white',
          )}
        />
      )}
      {!isLast && (
        <span className="relative mx-1 h-0 flex-1 border-t-2 border-dashed border-ink/40">
          {/* Once travelled, a solid line draws itself over the dashes */}
          <span
            className={cn(
              'absolute inset-x-0 -top-0.5 h-0.5 origin-left bg-ink transition-transform duration-500 motion-reduce:transition-none rtl:origin-right',
              !travelled && 'scale-x-0',
            )}
          />
        </span>
      )}
    </li>
  )
}
