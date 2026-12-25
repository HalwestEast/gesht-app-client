import * as React from 'react'
import * as TabsPrimitive from '@radix-ui/react-tabs'

import { glideUp } from '@/components/motion/glideUp'
import { ShownPanelContext } from '@/components/motion/pageTransition'
import { slideIn } from '@/components/motion/slideIn'
import { SlidingIndicator } from '@/components/motion/SlidingIndicator'
import { prefersReducedMotion, useGSAP } from '@/lib/motion'
import { cn } from '@/lib/utils'

/*
 * Tabs whose highlight slides to the tab you pick, while the new panel comes in
 * from the same side: from the right when you go right, from the left when you
 * go left.
 */

interface TabsState {
  value: string | undefined
  /** The tab that was open before this one; undefined when the tabs first show */
  previous: string | undefined
  listRef: React.RefObject<HTMLDivElement | null>
}

const TabsContext = React.createContext<TabsState | null>(null)

function useTabs(): TabsState {
  const tabs = React.use(TabsContext)
  if (!tabs) throw new Error('This component must be inside <Tabs>')
  return tabs
}

function Tabs({
  className,
  value: valueProp,
  defaultValue,
  onValueChange,
  children,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Root>) {
  // The same rules as Radix: with `value` the parent decides which tab is open,
  // otherwise we remember it. Radix doesn't share it, and the parts below need it.
  const [ownValue, setOwnValue] = React.useState(defaultValue)
  const value = valueProp ?? ownValue

  const [history, setHistory] = React.useState<
    Pick<TabsState, 'value' | 'previous'>
  >({ value, previous: undefined })
  if (history.value !== value) {
    setHistory({ value, previous: history.value })
  }

  const rootRef = React.useRef<HTMLDivElement>(null)
  const listRef = React.useRef<HTMLDivElement>(null)

  const tabs = React.useMemo(() => ({ ...history, listRef }), [history])

  return (
    <TabsContext value={tabs}>
      <TabsPrimitive.Root
        ref={rootRef}
        data-slot="tabs"
        className={cn('flex flex-col gap-2', className)}
        value={value}
        onValueChange={(next) => {
          setOwnValue(next)
          onValueChange?.(next)
        }}
        {...props}
      >
        <SmoothShrink of={rootRef} watch={value} />
        {children}
      </TabsPrimitive.Root>
    </TabsContext>
  )
}

function TabsList({
  className,
  indicatorClassName = 'rounded-xl bg-ink',
  children,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.List> & {
  /** How the highlight behind the open tab looks */
  indicatorClassName?: string
}) {
  const { value, listRef } = useTabs()

  return (
    <TabsPrimitive.List
      ref={listRef}
      data-slot="tabs-list"
      className={cn(
        'relative isolate inline-flex h-11 w-fit items-center justify-center rounded-2xl border-2 border-ink bg-white p-1 text-ink/70 shadow-pop-sm',
        className,
      )}
      {...props}
    >
      <SlidingIndicator
        active={value}
        itemSelector="[role=tab][data-state=active]"
        className={indicatorClassName}
      />
      {children}
    </TabsPrimitive.List>
  )
}

function TabsTrigger({
  className,
  value,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Trigger>) {
  return (
    <TabsPrimitive.Trigger
      data-slot="tabs-trigger"
      data-value={value}
      value={value}
      className={cn(
        "relative z-10 inline-flex h-full flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-1 text-sm font-bold whitespace-nowrap text-ink/70 transition-[color,background-color] outline-none focus-visible:ring-4 focus-visible:ring-sky-300/70 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:text-white data-[state=inactive]:hover:bg-ink/5 data-[state=inactive]:hover:text-ink [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className,
      )}
      {...props}
    />
  )
}

function TabsContent({
  className,
  value,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Content>) {
  const ref = React.useRef<HTMLDivElement>(null)
  const { value: openTab, previous, listRef } = useTabs()
  const isOpen = openTab === value
  const isShown = React.useRef(false)

  useGSAP(
    () => {
      isShown.current = isOpen
      if (!isOpen || previous === undefined) return

      const order = Array.from(
        listRef.current?.querySelectorAll('[role=tab]') ?? [],
        (tab) => tab.getAttribute('data-value'),
      )
      slideIn(ref.current, {
        goesForward: order.indexOf(value) > order.indexOf(previous),
      })
    },
    { dependencies: [isOpen] },
  )

  return (
    <ShownPanelContext value={isShown}>
      <TabsPrimitive.Content
        ref={ref}
        data-slot="tabs-content"
        className={cn(
          'flex-1 rounded-3xl outline-none focus-visible:ring-4 focus-visible:ring-sky-300/70',
          className,
        )}
        value={value}
        {...props}
      />
    </ShownPanelContext>
  )
}

/**
 * Opening a shorter panel makes the page shorter at once. If you had scrolled
 * down, this lets the page glide up instead of jumping (see glideUp).
 *
 * It shows nothing. It's a component so that it can come first in the tabs:
 * React runs its effect before the others, and the old height has to be held
 * before anything else measures the page.
 */
function SmoothShrink({
  of: ref,
  watch,
}: {
  of: React.RefObject<HTMLElement | null>
  watch: string | undefined
}) {
  const height = React.useRef(0)

  useGSAP(
    (context) => {
      const element = ref.current
      if (!element || height.current === 0 || prefersReducedMotion()) return
      element.style.minHeight = `${height.current}px`

      // Radix takes the old panel away right after this, and only then the new
      // height is known. The browser hasn't shown anything yet.
      queueMicrotask(() => {
        context.add(() => {
          glideUp(element)
        })
      })
    },
    { dependencies: [watch] },
  )

  React.useEffect(() => {
    const element = ref.current
    if (!element) return
    const observer = new ResizeObserver(() => {
      height.current = element.offsetHeight
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [ref])

  return null
}

export { Tabs, TabsList, TabsTrigger, TabsContent }
