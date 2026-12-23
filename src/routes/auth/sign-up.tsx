import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Container } from '@/components/Container'
import { useAuth } from '@/context/AuthContext'
import Logo from '@/components/logo'
import { getUsernameProblem, normalizeUsername } from '@/utils/username'

export const Route = createFileRoute('/auth/sign-up')({
  component: SignUpPage,
})

function SignUpPage() {
  return (
    <Container size="narrow">
      <SignUpForm />
    </Container>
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
    <div
      className={cn(
        'flex flex-col justify-center items-center gap-8 min-h-[80vh]',
        className,
      )}
      {...props}
    >
      <Logo />

      <Card className="max-w-sm w-full shadow-sm">
        <CardHeader className="pb-4 text-center">
          <CardTitle className="text-lg">Get started</CardTitle>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit}>
            <FieldGroup className="gap-5">
              <div className="grid grid-cols-2 gap-3">
                <Field>
                  <FieldLabel htmlFor="name">Name</FieldLabel>
                  <Input
                    id="name"
                    type="text"
                    placeholder="Hawbash"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    autoComplete="name"
                    required
                  />
                </Field>

                <Field data-invalid={!!usernameProblem}>
                  <FieldLabel htmlFor="username">Username</FieldLabel>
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
                  />
                  {usernameProblem && (
                    <FieldError id="username-error" className="text-xs">
                      {usernameProblem}
                    </FieldError>
                  )}
                </Field>
              </div>

              <Field>
                <FieldLabel htmlFor="email">Email</FieldLabel>
                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  required
                />
              </Field>

              <Field>
                <FieldLabel htmlFor="password">Password</FieldLabel>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="new-password"
                  required
                />
              </Field>

              <Button
                type="submit"
                className="w-full"
                disabled={isLoading || !!usernameProblem}
              >
                {isLoading ? 'Creating account…' : 'Create account'}
              </Button>

              {/* Divider */}
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t border-border" />
                </div>
                <div className="relative flex justify-center">
                  <span className="bg-card px-3 text-xs text-muted-foreground">
                    or
                  </span>
                </div>
              </div>

              <Button
                type="button"
                variant="outline"
                className="w-full gap-2"
                onClick={loginWithGoogle}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 640 640"
                  className="size-4 shrink-0"
                  aria-hidden="true"
                >
                  <path d="M564 325.8C564 467.3 467.1 568 324 568C186.8 568 76 457.2 76 320C76 182.8 186.8 72 324 72C390.8 72 447 96.5 490.3 136.9L422.8 201.8C334.5 116.6 170.3 180.6 170.3 320C170.3 406.5 239.4 476.6 324 476.6C422.2 476.6 459 406.2 464.8 369.7L324 369.7L324 284.4L560.1 284.4C562.4 297.1 564 309.3 564 325.8z" />
                </svg>
                Continue with Google
              </Button>

              <CardDescription className="text-center text-xs">
                Fill in your details to sign up
              </CardDescription>

              <FieldDescription className="text-center text-xs">
                Already have an account?{' '}
                <a
                  href="/auth/login"
                  className="font-medium text-foreground underline underline-offset-4 hover:opacity-70 transition-opacity"
                >
                  Sign in
                </a>
              </FieldDescription>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
