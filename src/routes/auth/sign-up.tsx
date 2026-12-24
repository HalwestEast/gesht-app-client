import { Link, createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { AuthLayout } from '@/components/auth/AuthLayout'
import { GoogleIcon } from '@/components/auth/GoogleIcon'
import { OrDivider } from '@/components/auth/OrDivider'
import { SmoothHeight } from '@/components/motion/SmoothHeight'
import { useAuth } from '@/context/AuthContext'
import { useLastValue } from '@/hooks/useLastValue'
import { getUsernameProblem, normalizeUsername } from '@/utils/username'

export const Route = createFileRoute('/auth/sign-up')({
  component: SignUpPage,
})

function SignUpPage() {
  return (
    <AuthLayout
      palette="lime"
      pattern="hexagons"
      tagline="Plan trips with friends."
    >
      <SignUpForm />
    </AuthLayout>
  )
}

function SignUpForm({ className, ...props }: React.ComponentProps<'div'>) {
  const navigate = Route.useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [username, setUsername] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const { signUp, loginWithGoogle } = useAuth()

  // Same rule as "Edit profile" and the server. Only shown once they've typed.
  const usernameProblem = username ? getUsernameProblem(username) : null
  // Stays while the message closes
  const lastProblem = useLastValue(usernameProblem)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (getUsernameProblem(username)) return
    setIsLoading(true)
    try {
      await signUp(email, name, username, password)
      navigate({ to: '/' })
    } catch (err) {
      console.error('Sign up failed', err)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Card
      className={cn('w-full gap-6 p-6 text-ink sm:p-8', className)}
      {...props}
    >
      <h1 className="text-2xl font-black sm:text-3xl">Create account</h1>

      <form onSubmit={handleSubmit}>
        <FieldGroup className="gap-5">
          <div className="grid grid-cols-2 gap-3">
            <Field className="gap-2">
              <FieldLabel htmlFor="name" className="font-bold">
                Name
              </FieldLabel>
              {/* dir="auto": names may be written in Arabic or Kurdish */}
              <Input
                id="name"
                type="text"
                dir="auto"
                placeholder="Hawbash"
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoComplete="name"
                required
                className="h-11"
              />
            </Field>

            <Field className="gap-2" data-invalid={!!usernameProblem}>
              <FieldLabel htmlFor="username" className="font-bold">
                Username
              </FieldLabel>
              <div className="relative">
                {/* Usernames show as @name around the app */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-sm font-bold text-ink/60"
                >
                  @
                </span>
                <Input
                  id="username"
                  type="text"
                  placeholder="hawa"
                  value={username}
                  onChange={(e) =>
                    setUsername(normalizeUsername(e.target.value))
                  }
                  autoComplete="username"
                  autoCapitalize="none"
                  spellCheck={false}
                  required
                  aria-invalid={!!usernameProblem}
                  aria-describedby={
                    usernameProblem ? 'username-error' : undefined
                  }
                  className="h-11 ps-7"
                />
              </div>
              {/* pt-2 on the inside instead of the field's gap (which -mt-4
                  takes back), so the space opens along with the message */}
              <SmoothHeight open={!!usernameProblem} className="-mt-4">
                <FieldError
                  id="username-error"
                  className="pt-2 text-xs font-semibold"
                >
                  {lastProblem}
                </FieldError>
              </SmoothHeight>
            </Field>
          </div>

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
            <FieldLabel htmlFor="password" className="font-bold">
              Password
            </FieldLabel>
            <Input
              id="password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
              required
              className="h-11"
            />
          </Field>

          <Button
            type="submit"
            className="h-11 w-full"
            disabled={isLoading || !!usernameProblem}
          >
            {isLoading ? 'Creating account…' : 'Create account'}
          </Button>

          <OrDivider />

          <Button
            type="button"
            variant="outline"
            className="h-11 w-full gap-2"
            onClick={loginWithGoogle}
          >
            <GoogleIcon />
            Continue with Google
          </Button>
        </FieldGroup>
      </form>

      {/* Ticket stub, like the bottom of the trip cards */}
      <p className="-mb-2 border-t-2 border-dashed border-ink/20 pt-2 text-center text-sm font-semibold text-ink/70">
        Have an account?{' '}
        <Link
          to="/auth/login"
          className="inline-flex h-10 items-center rounded-lg px-1 font-extrabold text-ink underline decoration-2 underline-offset-4 transition-colors outline-none hover:decoration-emerald-400 focus-visible:ring-4 focus-visible:ring-sky-300/70"
        >
          Sign in
        </Link>
      </p>
    </Card>
  )
}
