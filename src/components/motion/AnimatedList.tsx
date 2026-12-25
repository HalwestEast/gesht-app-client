import { Children, Component, createRef, isValidElement } from 'react'
import type { ComponentProps, ReactNode } from 'react'

import { Flip, SIMPLE, fadeOutInPlace } from '@/components/motion/flip'
import {
  EASE,
  gsap,
  isOnScreen,
  isShown,
  onlyOnScreen,
  prefersReducedMotion,
} from '@/lib/motion'
import { cn } from '@/lib/utils'

/** How long the list takes to close or open a gap */
const DURATION = 0.36

/**
 * Items this many pixels above or below the screen are animated too, because
 * they can move into view when another one goes away.
 */
const MARGIN = 200

/** The list right before it changes */
interface Before {
  /** The visible box, also halfway through an earlier animation */
  frame: DOMRect
  items: Set<Element>
  /** Where the items on screen are */
  state: Flip.FlipState
}

/**
 * A `<ul>` that shows what changed in it: a new item fades in, a removed one
 * fades out where it was, and the others move over to make or close the gap.
 * Use it like a normal list, and give the items a `key` that stays the same.
 *
 *   <AnimatedList className="space-y-4">
 *     {comments.map((c) => <li key={c.id}>…</li>)}
 *   </AnimatedList>
 *
 * Margins around the list go in `frameClassName`. The whole list appearing at
 * once isn't animated here (see Arrival.tsx).
 *
 * It's a class because React only lets classes look at the page right before
 * it changes, with getSnapshotBeforeUpdate().
 */
export class AnimatedList extends Component<
  ComponentProps<'ul'> & {
    /** Classes for the element around the list */
    frameClassName?: string
  },
  object,
  Before | null
> {
  private frameRef = createRef<HTMLDivElement>()
  private listRef = createRef<HTMLUListElement>()
  private motion = gsap.context(() => {})

  getSnapshotBeforeUpdate(previous: { children?: ReactNode }): Before | null {
    const frame = this.frameRef.current
    const list = this.listRef.current
    if (!frame || !list || !isShown(frame)) return null
    // Most updates (say, typing in a form next to the list) don't add or remove
    // anything
    if (getKeys(previous.children) === getKeys(this.props.children)) return null

    const box = frame.getBoundingClientRect()
    // Stay this tall until the animation starts. If the page suddenly gets
    // shorter while you're at the bottom of it, the browser jumps up.
    frame.style.minHeight = `${box.height}px`
    return {
      frame: box,
      items: new Set(list.children),
      state: Flip.getState(onlyOnScreen(list.children, MARGIN), {
        ...SIMPLE,
        props: 'opacity',
      }),
    }
  }

  componentDidUpdate(_props: unknown, _state: unknown, before: Before | null) {
    const frame = this.frameRef.current
    const list = this.listRef.current
    if (!before || !frame || !list) return

    // Stop what was still moving. `before` knows how far it got.
    this.motion.kill()
    const items = Array.from(list.children)
    const styled = items.filter((item) => item.matches('[style]'))
    if (styled.length > 0) {
      gsap.set(styled, { clearProps: 'opacity,transform' })
    }

    if (isOutOfSight(before, list)) {
      frame.style.height = ''
      frame.style.minHeight = ''
      list.style.scrollSnapType = ''
      return
    }

    const { height } = list.getBoundingClientRect()
    const added = onlyOnScreen(
      items.filter((item) => !before.items.has(item)),
      MARGIN,
    )
    const kept = before.state.targets.filter((item) => list.contains(item))
    const removed = before.state.elementStates.filter(
      ({ element }) => !list.contains(element),
    )

    // Something new gets its place at once. When something goes away, it fades
    // first and then the gap closes.
    const ease = added.length > 0 ? EASE.out : EASE.move

    // From here on the animation decides how tall the frame is
    const lessMotion = prefersReducedMotion()
    frame.style.height = lessMotion ? '' : `${before.frame.height}px`
    frame.style.minHeight = ''
    // A list that scrolls and snaps to its items (the photos) would jump along
    // with the moving ones, so it doesn't snap until they're in place
    list.style.scrollSnapType = lessMotion ? '' : 'none'

    this.motion.add(() => {
      if (added.length > 0) {
        gsap.fromTo(
          added,
          { opacity: 0, scale: lessMotion ? 1 : 0.96 },
          {
            opacity: 1,
            scale: 1,
            duration: DURATION,
            // When the others have mostly moved out of the way
            delay: lessMotion ? 0 : 0.08,
            ease: EASE.out,
            clearProps: 'opacity,transform',
          },
        )
      }
      if (lessMotion) return

      if (kept.length > 0) {
        Flip.from(before.state, {
          ...SIMPLE,
          targets: kept,
          duration: DURATION,
          ease,
          // Only moves the items, which don't change size
          scale: true,
          props: 'opacity',
        })
      }
      // What's below the list moves along with it
      gsap.to(frame, {
        height,
        duration: DURATION,
        ease,
        clearProps: 'height',
        onComplete: () => {
          list.style.scrollSnapType = ''
        },
      })
    })

    // React has already taken these items off the page. This one isn't part of
    // `motion`: when the list changes again right away, it should still finish.
    if (removed.length > 0 && !lessMotion) {
      fadeOutInPlace(removed, frame, before.frame)
    }
  }

  componentWillUnmount() {
    this.motion.revert()
  }

  render() {
    const { frameClassName, ...list } = this.props
    return (
      <div
        ref={this.frameRef}
        // `isolate` keeps the items that fade out behind this list only
        className={cn('relative isolate', frameClassName)}
      >
        <ul ref={this.listRef} {...list} />
      </div>
    )
  }
}

/**
 * Whether you see nothing of a change, because it's above or below the screen.
 * There's nothing to animate then. And if it's above, the browser itself keeps
 * what you're looking at in its place.
 */
function isOutOfSight({ frame, items, state }: Before, list: Element): boolean {
  const seen = state.elementStates.filter(({ bounds }) => isOnScreen(bounds))
  if (seen.some(({ element }) => !list.contains(element))) return false

  const moves = seen.map(
    ({ element, bounds }) => element.getBoundingClientRect().top - bounds.top,
  )
  const [move = 0] = moves
  // One pixel can be a rounding difference
  if (moves.some((other) => Math.abs(other - move) > 1)) return false
  // They all moved, so the change is above them. Is that part on the screen?
  if (Math.abs(move) > 1) return frame.top < 0
  // Nothing moved, so it's below them
  const added = Array.from(list.children).filter((item) => !items.has(item))
  return onlyOnScreen(added).length === 0
}

/** The keys of a list's items as one text, to see if any came, went or moved. */
function getKeys(children: ReactNode): string {
  return (
    Children.map(children, (child) =>
      isValidElement(child) ? child.key : null,
    )?.join() ?? ''
  )
}
