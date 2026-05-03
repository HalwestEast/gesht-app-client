import {
  Link,
  Outlet,
  createFileRoute,
  useRouterState,
} from '@tanstack/react-router'
import {
  IoFlash,
  IoFlashOutline,
  IoMap,
  IoMapOutline,
  IoSearch,
  IoSearchOutline,
} from 'react-icons/io5'
import { FaPlus, FaRegUserCircle, FaUserCircle } from 'react-icons/fa'

import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Container } from '@/components/Container'
import { requireAuth } from '@/utils/authUtils.ts'
import Logo from '@/components/logo'

export const Route = createFileRoute('/(app)')({
  beforeLoad: ({ context, location }) => {
    requireAuth(context.auth, location.pathname)
  },
  component: AppLayout,
})

function AppLayout() {
  const routerState = useRouterState()
  const pathname = routerState.location.pathname

  const activeTab = pathname.startsWith('/create-trip')
    ? 'create'
    : pathname.startsWith('/activity')
      ? 'activity'
      : pathname.startsWith('/account')
        ? 'account'
        : pathname.startsWith('/search')
          ? 'search'
          : 'home'

  return (
    <div className="min-h-screen flex flex-col pb-12 lg:pb-8">
      <header className="sticky top-0 z-10 bg-background px-4 pt-4 pb-2">
        <Logo />
      </header>
      <Container>
        <Outlet />
      </Container>
      <Tabs
        className="fixed bottom-0 left-0 right-0 bg-background p-2"
        value={activeTab}
      >
        <TabsList className="flex w-full justify-between max-w-full">
          <TabsTrigger asChild value="home">
            <Link to="/">
              {activeTab === 'home' ? <IoMap /> : <IoMapOutline />}
            </Link>
          </TabsTrigger>
          <TabsTrigger asChild value="search">
            <Link to="/search">
              {activeTab === 'search' ? <IoSearch /> : <IoSearchOutline />}
            </Link>
          </TabsTrigger>
          <TabsTrigger asChild value="create">
            <Link to="/create-trip">
              <FaPlus />
            </Link>
          </TabsTrigger>
          <TabsTrigger asChild value="activity">
            <Link to="/activity">
              {activeTab === 'activity' ? <IoFlash /> : <IoFlashOutline />}
            </Link>
          </TabsTrigger>
          <TabsTrigger asChild value="account">
            <Link to="/account">
              {activeTab === 'account' ? <FaUserCircle /> : <FaRegUserCircle />}
            </Link>
          </TabsTrigger>
        </TabsList>
      </Tabs>
    </div>
  )
}
