import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { AuthLayout } from '@/components/auth/AuthLayout'
import { GoogleIcon } from '@/components/auth/GoogleIcon'
import { OrDivider } from '@/components/auth/OrDivider'
import { useAuth } from '@/context/AuthContext'

export const Route = createFileRoute('/auth/login')({
  component: LoginPage,
})

function LoginPage() {
  return (
    <AuthLayout
      palette="citrus"
      pattern="bubbles"
      tagline="Plan trips with your people."
      description="Dates, plans, photos and memories, shared with everyone on the trip."
    >
      <LoginForm />
    </AuthLayout>
  )
}

function LoginForm({ className, ...props }: React.ComponentProps<'div'>) {
  const navigate = Route.useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const { login, loginWithGoogle } = useAuth()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    try {
      await login(email, password)
      navigate({ to: '/' })
    } catch (err) {
      console.error('Login failed', err)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Card
      className={cn('w-full gap-6 p-6 text-ink sm:p-8', className)}
      {...props}
    >
      <div>
        <h1 className="text-2xl font-black tracking-tight sm:text-3xl">
          Welcome back
        </h1>
        <p className="mt-1 text-sm font-semibold text-ink/70">
          Pick up where you left off.
        </p>
      </div>

      <form onSubmit={handleSubmit}>
        <FieldGroup className="gap-5">
          <Button
            type="button"
            variant="outline"
            className="h-11 w-full gap-2"
            onClick={loginWithGoogle}
          >
            <GoogleIcon />
            Continue with Google
          </Button>

          <OrDivider />

          {/* Email / password */}
          <Field className="gap-2">
            <FieldLabel htmlFor="email" className="font-bold">
              Email
            </FieldLabel>
            <Input
              id="email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
              className="h-11"
            />
          </Field>

          <Field className="gap-2">
            <div className="flex items-center justify-between">
              <FieldLabel htmlFor="password" className="font-bold">
                Password
              </FieldLabel>
              <a
                href="/auth/forgot-password"
                className="text-xs font-bold text-ink/70 underline-offset-4 transition-colors hover:text-ink hover:underline"
                tabIndex={-1}
              >
                Forgot password?
              </a>
            </div>
            <Input
              id="password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
              className="h-11"
            />
          </Field>

          <Button type="submit" className="h-11 w-full" disabled={isLoading}>
            {isLoading ? 'Signing in…' : 'Sign in'}
          </Button>
        </FieldGroup>
      </form>

      {/* Ticket stub, like the bottom of the trip cards */}
      <p className="-mb-2 border-t-2 border-dashed border-ink/20 pt-2 text-center text-sm font-semibold text-ink/70">
        Don&apos;t have an account?{' '}
        <a
          href="/auth/sign-up"
          className="inline-flex h-10 items-center rounded-lg px-1 font-extrabold text-ink underline decoration-2 underline-offset-4 outline-none hover:decoration-amber-400 focus-visible:ring-4 focus-visible:ring-sky-300/70"
        >
          Sign up
        </a>
      </p>
    </Card>
  )
}
