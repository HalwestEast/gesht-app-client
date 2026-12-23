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
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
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
 */

type NavKey = 'home' | 'search' | 'create' | 'activity' | 'account'
type NavPath = '/' | '/search' | '/create-trip' | '/activity' | '/account'

/** Which nav item the current page belongs to. Trip pages count as "home". */
function getActiveNavKey(pathname: string): NavKey | null {
  if (pathname === '/' || pathname.startsWith('/trips/')) return 'home'
  if (pathname.startsWith('/search')) return 'search'
  if (pathname.startsWith('/create-trip')) return 'create'
  if (pathname.startsWith('/activity')) return 'activity'
  if (pathname.startsWith('/account')) return 'account'
  return null
}

function useActiveNavKey() {
  return useRouterState({
    select: (state) => getActiveNavKey(state.location.pathname),
  })
}

function UserAvatar({
  user,
  className,
}: {
  user: User | undefined
  className?: string
}) {
  return (
    <Avatar className={className}>
      <AvatarImage src={user?.image ?? undefined} alt="" />
      <AvatarFallback className="text-[10px] font-semibold">
        {getInitials(user?.name ?? null)}
      </AvatarFallback>
    </Avatar>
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

const desktopLinkClass =
  'flex items-center gap-2 text-xs font-semibold uppercase tracking-widest transition-colors hover:text-foreground'

export function DesktopNav() {
  const activeKey = useActiveNavKey()
  const { session } = useAuth()
  const user = session?.user

  return (
    <header className="sticky top-0 z-40 hidden border-b bg-background/95 px-6 backdrop-blur supports-backdrop-filter:bg-background/80 md:block">
      {/* Same max width as <Container>, so the logo lines up with the page content */}
      <nav
        aria-label="Main"
        className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-8"
      >
        <Link to="/" aria-label="gesht home" className="shrink-0">
          <Logo className="text-2xl" />
        </Link>

        <div className="flex min-w-0 items-center gap-6">
          <Link
            to="/account"
            aria-current={activeKey === 'account' ? 'page' : undefined}
            className={cn(
              desktopLinkClass,
              'min-w-0',
              activeKey === 'account'
                ? 'text-foreground'
                : 'text-muted-foreground',
            )}
          >
            <UserAvatar user={user} className="size-7" />
            <span className="max-w-40 truncate">{user?.name ?? 'Account'}</span>
          </Link>

          {DESKTOP_LINKS.map(({ key, to, label, icon: Icon }) => (
            <Link
              key={key}
              to={to}
              aria-current={activeKey === key ? 'page' : undefined}
              className={cn(
                desktopLinkClass,
                'shrink-0',
                activeKey === key ? 'text-foreground' : 'text-muted-foreground',
              )}
            >
              {Icon && <Icon className="size-3.5" aria-hidden="true" />}
              {label}
            </Link>
          ))}

          <Button
            asChild
            size="sm"
            className="shrink-0 text-xs font-semibold uppercase tracking-widest"
          >
            <Link
              to="/create-trip"
              aria-current={activeKey === 'create' ? 'page' : undefined}
            >
              <FaPlus className="size-3" aria-hidden="true" />
              New trip
            </Link>
          </Button>
        </div>
      </nav>
    </header>
  )
}

// ── Mobile ─────────────────────────────────────────────────────────────────

export function MobileHeader() {
  return (
    <header className="sticky top-0 z-40 bg-background px-4 pt-4 pb-2 md:hidden">
      <Link to="/" aria-label="gesht home" className="mx-auto block w-fit">
        <Logo />
      </Link>
    </header>
  )
}

/**
 * Fixed bottom tab bar. Its row is h-14 (3.5rem) plus the iPhone home-indicator
 * area, and the app layout in routes/(app)/route.tsx pads the page by the same
 * amount, so the bar never covers content. Change both together.
 */
export function MobileTabBar() {
  const activeKey = useActiveNavKey()
  const { session } = useAuth()

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-40 border-t bg-background/95 pb-safe backdrop-blur supports-backdrop-filter:bg-background/80 md:hidden"
    >
      <ul className="mx-auto grid h-14 max-w-md grid-cols-5">
        <TabLink to="/" label="Trips" isActive={activeKey === 'home'}>
          {activeKey === 'home' ? <IoMap /> : <IoMapOutline />}
        </TabLink>

        <TabLink to="/search" label="Search" isActive={activeKey === 'search'}>
          {activeKey === 'search' ? <IoSearch /> : <IoSearchOutline />}
        </TabLink>

        {/* The main action stands out, like the "+ Log" button on Letterboxd */}
        <TabLink
          to="/create-trip"
          label="New trip"
          isActive={activeKey === 'create'}
        >
          <span className="flex size-9 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <FaPlus className="size-3.5" aria-hidden="true" />
          </span>
        </TabLink>

        <TabLink
          to="/activity"
          label="Activity"
          isActive={activeKey === 'activity'}
        >
          {activeKey === 'activity' ? <IoFlash /> : <IoFlashOutline />}
        </TabLink>

        <TabLink
          to="/account"
          label="Account"
          isActive={activeKey === 'account'}
        >
          <UserAvatar
            user={session?.user}
            className={cn(
              'size-7',
              activeKey === 'account' &&
                'ring-2 ring-foreground ring-offset-2 ring-offset-background',
            )}
          />
        </TabLink>
      </ul>
    </nav>
  )
}

function TabLink({
  to,
  label,
  isActive,
  children,
}: {
  to: NavPath
  label: string
  isActive: boolean
  children: ReactNode
}) {
  return (
    <li className="flex">
      <Link
        to={to}
        aria-label={label}
        aria-current={isActive ? 'page' : undefined}
        className={cn(
          'flex flex-1 items-center justify-center transition-colors [&>svg]:size-6',
          isActive
            ? 'text-foreground'
            : 'text-muted-foreground hover:text-foreground',
        )}
      >
        {children}
      </Link>
    </li>
  )
}
