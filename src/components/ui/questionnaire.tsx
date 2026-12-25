import * as React from 'react'
import { Questionnaire as QuestionnairePrimitive } from '@shadcn/react/questionnaire'
import { CheckIcon } from 'lucide-react'

import type { Button } from '@/components/ui/button'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'

/*
 * shadcn/ui Questionnaire: https://ui.shadcn.com/docs/components/radix/questionnaire
 *
 * The behaviour (steps, answers, validation, keyboard support) comes from the
 * `@shadcn/react` package. This file only adds the styles, so it is ours to
 * change, like the other files in components/ui.
 *
 * Copied from the shadcn "radix-nova" registry by hand, because the CLI has no
 * Questionnaire for this project's "new-york" style. Changes from the original:
 * - the import paths point at this project (`cn`, `buttonVariants`, lucide)
 * - restyled in the app's "pop" look: ink outlines, hard shadows, a yellow
 *   checked state and the same focus ring as the other inputs
 * - the marks and the error message animate in
 */

function Questionnaire({
  className,
  ...props
}: React.ComponentProps<typeof QuestionnairePrimitive.Root>) {
  return (
    <QuestionnairePrimitive.Root
      data-slot="questionnaire"
      className={cn('flex w-full min-w-0 flex-col gap-4', className)}
      {...props}
    />
  )
}

function QuestionnaireProgress({
  className,
  ...props
}: React.ComponentProps<typeof QuestionnairePrimitive.Progress>) {
  return (
    <QuestionnairePrimitive.Progress
      data-slot="questionnaire-progress"
      className={cn(
        'min-h-[1lh] w-fit min-w-[14ch] text-xs font-bold text-ink/70 tabular-nums',
        className,
      )}
      {...props}
    />
  )
}

function QuestionnaireItem({
  className,
  ...props
}: React.ComponentProps<typeof QuestionnairePrimitive.Item>) {
  return (
    <QuestionnairePrimitive.Item
      data-slot="questionnaire-item"
      className={cn(
        'flex min-w-0 flex-col gap-4 border-0 p-0 outline-none',
        className,
      )}
      {...props}
    />
  )
}

function QuestionnaireTitle({
  className,
  ...props
}: React.ComponentProps<typeof QuestionnairePrimitive.Title>) {
  return (
    <QuestionnairePrimitive.Title
      data-slot="questionnaire-title"
      className={cn(
        // A <legend> sits outside the item's flex gap, so it needs its own
        // margin: a small one above a description, a bigger one without
        'mb-1 text-xl leading-snug font-black text-pretty text-ink sm:text-2xl [&:not(:has(~[data-slot=questionnaire-description]))]:mb-4',
        className,
      )}
      {...props}
    />
  )
}

function QuestionnaireDescription({
  className,
  ...props
}: React.ComponentProps<typeof QuestionnairePrimitive.Description>) {
  return (
    <QuestionnairePrimitive.Description
      data-slot="questionnaire-description"
      className={cn('text-sm text-pretty text-ink/70', className)}
      {...props}
    />
  )
}

function QuestionnaireChoices({
  className,
  ...props
}: React.ComponentProps<typeof QuestionnairePrimitive.Choices>) {
  return (
    <QuestionnairePrimitive.Choices
      data-slot="questionnaire-choices"
      className={cn(
        'group/questionnaire-choices grid min-w-0 gap-2',
        className,
      )}
      {...props}
    />
  )
}

function QuestionnaireChoice({
  children,
  className,
  ...props
}: React.ComponentProps<typeof QuestionnairePrimitive.Choice>) {
  return (
    <QuestionnairePrimitive.Choice
      data-slot="questionnaire-choice"
      className={cn(
        // A white sticker that lifts on hover, presses down when tapped and
        // turns yellow when chosen
        'group/questionnaire-choice relative flex min-h-11 cursor-pointer items-center gap-3 rounded-2xl border-2 border-ink bg-white px-3 py-2.5 text-start text-sm font-bold text-ink shadow-pop-sm transition-[translate,box-shadow,background-color] outline-none select-none',
        'hover:bg-yellow-50 hover:shadow-pop motion-safe:hover:-translate-y-0.5 active:shadow-none motion-safe:active:translate-y-0.5',
        'has-[>input:focus-visible]:ring-4 has-[>input:focus-visible]:ring-sky-300/70',
        'data-checked:bg-yellow-200 data-checked:hover:bg-yellow-200 data-invalid:border-rose-500',
        'data-disabled:pointer-events-none data-disabled:cursor-not-allowed data-disabled:opacity-50',
        // Only one mark shows: a dot for single answers, a tick for several
        '[&[data-checked][data-type=radio]_[data-slot=questionnaire-choice-indicator-dot]]:block',
        '[&[data-checked][data-type=checkbox]_[data-slot=questionnaire-choice-indicator-check]]:block',
        className,
      )}
      {...props}
    >
      {/* The real radio or checkbox: invisible, but it covers the whole card,
          so a tap anywhere chooses it and keyboards and screen readers work
          as usual */}
      <QuestionnairePrimitive.ChoiceInput
        data-slot="questionnaire-choice-input"
        className="absolute inset-0 z-10 size-full cursor-pointer opacity-0"
      />
      <span
        aria-hidden="true"
        data-slot="questionnaire-choice-indicator"
        className="pointer-events-none relative flex size-5 shrink-0 items-center justify-center rounded-md border-2 border-ink bg-white transition-colors group-data-checked/questionnaire-choice:bg-ink group-data-checked/questionnaire-choice:text-white group-data-[type=radio]/questionnaire-choice:rounded-full"
      >
        <span
          data-slot="questionnaire-choice-indicator-dot"
          className="hidden size-2 animate-pop-in rounded-full bg-white"
        />
        <CheckIcon
          data-slot="questionnaire-choice-indicator-check"
          className="hidden size-3.5 animate-pop-in"
          strokeWidth={3.5}
        />
      </span>
      <QuestionnairePrimitive.ChoiceLabel
        data-slot="questionnaire-choice-label"
        className="flex min-w-0 flex-1 flex-col gap-0.5 leading-snug"
      >
        {children}
      </QuestionnairePrimitive.ChoiceLabel>
      {/* The keyboard shortcut letter, only shown when shortcuts are on */}
      <QuestionnairePrimitive.ChoiceShortcut
        data-slot="questionnaire-choice-shortcut"
        className="pointer-events-none ms-auto hidden size-6 shrink-0 items-center justify-center rounded-md border-2 border-ink/25 bg-white font-mono text-[0.6875rem] leading-none font-bold text-ink/60 group-data-[shortcut]/questionnaire-choice:inline-flex"
      />
    </QuestionnairePrimitive.Choice>
  )
}

function QuestionnaireChoiceDescription({
  className,
  ...props
}: React.ComponentProps<'span'>) {
  return (
    <span
      data-slot="questionnaire-choice-description"
      className={cn('text-xs font-semibold text-ink/60', className)}
      {...props}
    />
  )
}

function QuestionnaireInput({
  className,
  ...props
}: React.ComponentProps<typeof QuestionnairePrimitive.Input>) {
  return (
    <div
      data-slot="questionnaire-input-wrapper"
      className="group/questionnaire-input relative w-full min-w-0"
    >
      <QuestionnairePrimitive.Input
        data-slot="questionnaire-input"
        className={cn(
          // The same look as components/ui/input.tsx
          'h-11 w-full min-w-0 rounded-xl border-2 border-ink bg-white px-3 py-1 text-base font-medium text-ink transition-[color,box-shadow] outline-none placeholder:text-zinc-400 selection:bg-yellow-200 selection:text-ink md:text-sm',
          'focus-visible:shadow-pop-sm focus-visible:ring-4 focus-visible:ring-sky-300/60',
          'aria-invalid:border-rose-500 aria-invalid:ring-rose-200',
          'disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50',
          className,
        )}
        {...props}
      />
    </div>
  )
}

function QuestionnaireError({
  className,
  ...props
}: React.ComponentProps<typeof QuestionnairePrimitive.Error>) {
  return (
    <QuestionnairePrimitive.Error
      data-slot="questionnaire-error"
      className={cn(
        'flex animate-in items-center gap-1.5 text-sm font-bold text-rose-700 duration-300 fade-in',
        className,
      )}
      {...props}
    />
  )
}

function QuestionnaireActions({
  className,
  ...props
}: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="questionnaire-actions"
      className={cn(
        // Back on the left; Skip and Next (or Submit) on the right
        'grid min-h-11 w-full grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-2 sm:min-h-9',
        // The smallest phones: a little closer together, so all three fit
        'max-[21rem]:gap-1.5 max-[21rem]:*:px-2.5',
        className,
      )}
      {...props}
    />
  )
}

type NavigationButtonProps = Pick<
  React.ComponentProps<typeof Button>,
  'size' | 'variant'
>

function QuestionnairePrevious({
  children,
  className,
  size = 'default',
  variant = 'outline',
  ...props
}: React.ComponentProps<typeof QuestionnairePrimitive.Previous> &
  NavigationButtonProps) {
  return (
    <QuestionnairePrimitive.Previous
      data-slot="questionnaire-previous"
      data-size={size}
      data-variant={variant}
      className={cn(
        buttonVariants({ size, variant }),
        'col-start-1 row-start-1 min-h-11 justify-self-start sm:min-h-0',
        className,
      )}
      {...props}
    >
      {children ?? 'Previous'}
    </QuestionnairePrimitive.Previous>
  )
}

function QuestionnaireSkip({
  children,
  className,
  size = 'default',
  variant = 'outline',
  ...props
}: React.ComponentProps<typeof QuestionnairePrimitive.Skip> &
  NavigationButtonProps) {
  return (
    <QuestionnairePrimitive.Skip
      data-slot="questionnaire-skip"
      data-size={size}
      data-variant={variant}
      className={cn(
        buttonVariants({ size, variant }),
        'col-start-2 row-start-1 min-h-11 justify-self-end sm:min-h-0',
        className,
      )}
      {...props}
    >
      {children ?? 'Skip'}
    </QuestionnairePrimitive.Skip>
  )
}

function QuestionnaireNext({
  children,
  className,
  size = 'default',
  variant = 'default',
  ...props
}: React.ComponentProps<typeof QuestionnairePrimitive.Next> &
  NavigationButtonProps) {
  return (
    <QuestionnairePrimitive.Next
      data-slot="questionnaire-next"
      data-size={size}
      data-variant={variant}
      className={cn(
        buttonVariants({ size, variant }),
        'col-start-3 row-start-1 min-h-11 justify-self-end sm:min-h-0',
        className,
      )}
      {...props}
    >
      {children ?? 'Next'}
    </QuestionnairePrimitive.Next>
  )
}

function QuestionnaireSubmit({
  children,
  className,
  size = 'default',
  variant = 'default',
  ...props
}: React.ComponentProps<typeof QuestionnairePrimitive.Submit> &
  NavigationButtonProps) {
  return (
    <QuestionnairePrimitive.Submit
      data-slot="questionnaire-submit"
      data-size={size}
      data-variant={variant}
      className={cn(
        buttonVariants({ size, variant }),
        'col-start-3 row-start-1 min-h-11 justify-self-end sm:min-h-0',
        className,
      )}
      {...props}
    >
      {children ?? 'Submit'}
    </QuestionnairePrimitive.Submit>
  )
}

export {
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
  QuestionnaireProgress,
  QuestionnaireSkip,
  QuestionnaireSubmit,
  QuestionnaireTitle,
}
