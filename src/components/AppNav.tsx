import { Link, useRouterState } from '@tanstack/react-router'
import { FaPlus } from 'react-icons/fa'
import {
  IoFlash,
  IoFlashOutline,
  IoMap,
  IoMapOutline,
  IoSearch,
  IoSearchOutline,
} from 'react-icons/io5'
import type { ReactNode } from 'react'
import type { IconType } from 'react-icons'
import type { User } from '@/context/AuthContext'
import { useAuth } from '@/context/AuthContext'
import Logo from '@/components/logo'
import { SlidingIndicator } from '@/components/motion/SlidingIndicator'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
  useIsCreateTripOpen,
  useOpenCreateTrip,
} from '@/hooks/useCreateTripModal'
import { useHasUnreadActivity } from '@/hooks/api/useActivity'
import { pickPalette } from '@/lib/palettes'
import { cn } from '@/lib/utils'
import getInitials from '@/utils/getInitials'

/*
 * App navigation, laid out like Letterboxd:
 * - Desktop (md and up): a sticky top bar. Logo on the left; profile, text
 *   links and a "+ New trip" button on the right.
 * - Mobile (below md): a logo header at the top and an icon tab bar fixed to
 *   the bottom of the screen.
 *
 * Both versions are always rendered and CSS breakpoints (`md:hidden` /
 * `hidden md:block`) decide which one is visible, so nothing jumps around
 * while the page loads.
 *
 * Pop style: white bars with thick ink borders, and the current page is
 * always marked with a yellow sticker (a pill with an ink outline). It's one
 * sticker per bar, which slides to the page you open.
 */

type NavKey = 'home' | 'search' | 'activity' | 'account'
type NavPath = '/' | '/search' | '/activity' | '/account'

/** Which nav item the current page belongs to. Trip pages count as "home". */
function getActiveNavKey(pathname: string): NavKey | null {
  if (pathname === '/' || pathname.startsWith('/trips/')) return 'home'
  if (pathname.startsWith('/search')) return 'search'
  if (pathname.startsWith('/activity')) return 'activity'
  if (pathname.startsWith('/account')) return 'account'
  return null
}

function useActiveNavKey() {
  return useRouterState({
    select: (state) => getActiveNavKey(state.location.pathname),
  })
}

/** The yellow sticker behind the current page's link */
const ACTIVE_STICKER =
  'rounded-full border-2 border-ink bg-yellow-300 shadow-pop-sm'

/** Keyboard focus ring shared by the nav's links */
const focusRing =
  'outline-none focus-visible:ring-4 focus-visible:ring-sky-300/70'

function UserAvatar({
  user,
  className,
}: {
  user: User | undefined
  className?: string
}) {
  return (
    <Avatar className={cn('border-2 border-ink', className)}>
      <AvatarImage src={user?.image ?? undefined} alt="" />
      {/* No photo: initials on a colour picked from the user id, so the same
          person always gets the same colour across the app */}
      <AvatarFallback
        className={cn(
          'text-[10px] font-bold text-ink',
          pickPalette(user?.id ?? '').soft,
        )}
      >
        {getInitials(user?.name ?? null)}
      </AvatarFallback>
    </Avatar>
  )
}

/** Read out after "Activity" by screen readers while the dot is showing */
const UNREAD_ACTIVITY_LABEL = '(new notifications)'

/**
 * The dot on the Activity tab that says there is unread activity: violet
 * with an ink outline, like the "New" stickers on the activity page. Its
 * parent must be `relative`; `className` places it.
 */
function UnreadDot({ className }: { className: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'absolute size-3 animate-pop-in rounded-full border-2 border-ink bg-violet-300',
        className,
      )}
    />
  )
}

// ── Desktop ────────────────────────────────────────────────────────────────

const DESKTOP_LINKS: Array<{
  key: NavKey
  to: NavPath
  label: string
  icon?: IconType
}> = [
  { key: 'home', to: '/', label: 'Trips' },
  { key: 'activity', to: '/activity', label: 'Activity' },
  { key: 'search', to: '/search', label: 'Search', icon: IoSearch },
]

/** Desktop links are pills. z-10 keeps their text above the sliding sticker. */
function desktopLinkClass(isActive: boolean) {
  return cn(
    'relative z-10 flex h-9 items-center gap-2 rounded-full border-2 border-transparent px-3 text-xs font-extrabold uppercase transition-colors',
    focusRing,
    isActive
      ? 'text-ink'
      : 'text-ink/70 hover:bg-yellow-100 hover:text-ink active:bg-yellow-200',
  )
}

export function DesktopNav() {
  const activeKey = useActiveNavKey()
  const { session } = useAuth()
  const user = session?.user
  const isCreatingTrip = useIsCreateTripOpen()
  const openCreateTrip = useOpenCreateTrip()
  const hasUnreadActivity = useHasUnreadActivity()

  return (
    <header className="sticky top-0 z-40 hidden border-b-2 border-ink bg-white px-6 md:block">
      {/* Same max width as <Container>, so the logo lines up with the page content */}
      <nav
        aria-label="Main"
        className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-6"
      >
        <Link
          to="/"
          aria-label="gesht home"
          // ring-offset keeps a little white gap between the letters and the focus ring
          className={cn(
            'shrink-0 rounded-xl focus-visible:ring-offset-2',
            focusRing,
          )}
        >
          <Logo />
        </Link>

        <div className="relative isolate flex min-w-0 items-center gap-1">
          <SlidingIndicator
            active={activeKey}
            itemSelector="[aria-current=page]"
            className={ACTIVE_STICKER}
          />
          <Link
            to="/account"
            aria-current={activeKey === 'account' ? 'page' : undefined}
            className={cn(
              desktopLinkClass(activeKey === 'account'),
              // Less padding on the avatar side, so it sits snugly in the pill
              'min-w-0 ps-1',
            )}
          >
            <UserAvatar user={user} className="size-7" />
            <span dir="auto" className="max-w-40 truncate">
              {user?.name ?? 'Account'}
            </span>
          </Link>

          {DESKTOP_LINKS.map(({ key, to, label, icon: Icon }) => (
            <Link
              key={key}
              to={to}
              aria-current={activeKey === key ? 'page' : undefined}
              className={cn(desktopLinkClass(activeKey === key), 'shrink-0')}
            >
              {Icon && <Icon className="size-3.5" aria-hidden="true" />}
              {label}
              {key === 'activity' && hasUnreadActivity && (
                <>
                  <span className="sr-only">{UNREAD_ACTIVITY_LABEL}</span>
                  {/* Stuck on the pill's top corner, like a sticker */}
                  <UnreadDot className="-end-1 -top-1" />
                </>
              )}
            </Link>
          ))}

          {/* The main action: an ink button that opens the "New trip"
              modal, and turns into the yellow sticker while it's open */}
          <Button
            type="button"
            size="sm"
            variant={isCreatingTrip ? 'secondary' : 'default'}
            aria-haspopup="dialog"
            onClick={openCreateTrip}
            className="ms-3 h-9 shrink-0 rounded-full px-4 text-xs font-extrabold uppercase has-[>svg]:px-4"
          >
            <FaPlus
              className="size-3 motion-safe:group-hover/button:rotate-90"
              aria-hidden="true"
            />
            New trip
          </Button>
        </div>
      </nav>
    </header>
  )
}

// ── Mobile ─────────────────────────────────────────────────────────────────

export function MobileHeader() {
  return (
    <header className="sticky top-0 z-40 flex h-14 items-center justify-center border-b-2 border-ink bg-white px-4 md:hidden">
      <Link
        to="/"
        aria-label="gesht home"
        className={cn('rounded-xl focus-visible:ring-offset-2', focusRing)}
      >
        <Logo className="text-2xl" />
      </Link>
    </header>
  )
}

/**
 * Fixed bottom tab bar. It is an h-14 (3.5rem) row plus its 2px top border
 * plus the iPhone home-indicator area. The app layout in routes/(app)/route.tsx
 * pads the page by the same amount, so the bar never covers content, and
 * main.tsx lifts toasts above it. Change them together.
 */
export function MobileTabBar() {
  const activeKey = useActiveNavKey()
  const { session } = useAuth()
  const hasUnreadActivity = useHasUnreadActivity()

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-40 border-t-2 border-ink bg-white pb-safe md:hidden"
    >
      <div className="relative isolate mx-auto max-w-md">
        <SlidingIndicator
          active={activeKey}
          itemSelector="[aria-current=page] > span"
          className={ACTIVE_STICKER}
        />
        <ul className="grid h-14 grid-cols-5">
          <TabLink to="/" label="Trips" isActive={activeKey === 'home'}>
            {activeKey === 'home' ? (
              <IoMap className={FILLED_ICON} />
            ) : (
              <IoMapOutline />
            )}
          </TabLink>

          <TabLink
            to="/search"
            label="Search"
            isActive={activeKey === 'search'}
          >
            {activeKey === 'search' ? (
              <IoSearch className={FILLED_ICON} />
            ) : (
              <IoSearchOutline />
            )}
          </TabLink>

          {/* The main action stands out, like the "+ Log" button on Letterboxd */}
          <CreateTripTab />

          <TabLink
            to="/activity"
            label={
              hasUnreadActivity
                ? `Activity ${UNREAD_ACTIVITY_LABEL}`
                : 'Activity'
            }
            isActive={activeKey === 'activity'}
            showUnreadDot={hasUnreadActivity}
          >
            {activeKey === 'activity' ? (
              <IoFlash className={FILLED_ICON} />
            ) : (
              <IoFlashOutline />
            )}
          </TabLink>

          <TabLink
            to="/account"
            label="Account"
            isActive={activeKey === 'account'}
          >
            <UserAvatar user={session?.user} className="size-7" />
          </TabLink>
        </ul>
      </div>
    </nav>
  )
}

/** The open page's icon is filled in, and grows a little into place */
const FILLED_ICON = 'animate-pop-in [--pop-in-from:0.8] [--pop-in-opacity:1]'

/**
 * One tab: an icon (or avatar). The yellow sticker slides behind it while its
 * page is open. The whole column is the link, so the tap target stays big.
 */
function TabLink({
  to,
  label,
  isActive,
  showUnreadDot = false,
  children,
}: {
  to: NavPath
  label: string
  isActive: boolean
  /** Put the unread dot on the icon's top corner */
  showUnreadDot?: boolean
  children: ReactNode
}) {
  return (
    <li className="flex">
      <Link
        to={to}
        aria-label={label}
        aria-current={isActive ? 'page' : undefined}
        // `group` lets the icon below react to presses and keyboard focus
        className="group flex flex-1 items-center justify-center outline-none"
      >
        <span
          className={cn(
            // z-10: above the sticker. The see-through border is as thick as
            // the sticker's, so the unread dot sits at the same spot on both.
            'relative z-10 flex h-9 w-14 items-center justify-center rounded-full border-2 border-transparent transition [&>svg]:size-6',
            'group-focus-visible:ring-4 group-focus-visible:ring-sky-300/70',
            'motion-safe:group-active:scale-90 motion-safe:group-active:duration-75',
            isActive ? 'text-ink' : 'text-ink/60 group-hover:text-ink',
          )}
        >
          {children}
          {/* The 24px icon sits in the middle of this 52×32 box, so these
              offsets put the dot on its top-right corner */}
          {showUnreadDot && <UnreadDot className="end-2.5 top-0.5" />}
        </span>
      </Link>
    </li>
  )
}

/**
 * The "+" tab: a round ink button with a hard shadow that presses down when
 * tapped. It opens the "New trip" modal (a button, not a link, because it
 * opens something on this page instead of going to another one).
 */
function CreateTripTab() {
  const isCreatingTrip = useIsCreateTripOpen()
  const openCreateTrip = useOpenCreateTrip()

  return (
    <li className="flex">
      <button
        type="button"
        aria-label="New trip"
        aria-haspopup="dialog"
        onClick={openCreateTrip}
        className="group flex flex-1 items-center justify-center outline-none"
      >
        <span
          className={cn(
            // z-10: above the yellow sticker, when that slides by
            'relative z-10 flex size-10 items-center justify-center rounded-full border-2 border-ink shadow-pop-sm transition',
            'group-active:shadow-none motion-safe:group-active:translate-y-0.5',
            'group-focus-visible:ring-4 group-focus-visible:ring-sky-300/70',
            // Yellow like the other active tabs while the modal is open
            isCreatingTrip ? 'bg-yellow-300 text-ink' : 'bg-ink text-white',
          )}
        >
          <FaPlus
            className={cn(
              'size-4 transition-transform duration-300',
              isCreatingTrip && 'motion-safe:rotate-90',
            )}
            aria-hidden="true"
          />
        </span>
      </button>
    </li>
  )
}
