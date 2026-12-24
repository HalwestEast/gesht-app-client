import { useRef } from 'react'
import type { ReactNode, RefObject } from 'react'
import type { PaletteName } from '@/lib/palettes'
import type { PatternName } from '@/lib/patterns'
import Logo from '@/components/logo'
import { Pattern } from '@/components/pop/Pattern'
import { Sticker } from '@/components/pop/Sticker'
import {
  DURATION,
  EASE,
  gsap,
  prefersReducedMotion,
  useGSAP,
} from '@/lib/motion'
import { getPalette } from '@/lib/palettes'
import { cn } from '@/lib/utils'

/*
 * The frame of the login and sign-up pages.
 * - Desktop (md and up): a tall, bright hero on the left, the form on the right.
 * - Phones: the hero shrinks to a short banner above the form.
 *
 *   <AuthLayout palette="citrus" pattern="bubbles" tagline="Plan trips with friends.">
 *     <LoginForm />
 *   </AuthLayout>
 */
interface HeroProps {
  palette: PaletteName
  pattern: PatternName
  /** The big headline, e.g. "Plan trips with friends." */
  tagline: string
}

export function AuthLayout({
  children,
  ...hero
}: HeroProps & {
  /** The form card */
  children: ReactNode
}) {
  const ref = useRef<HTMLDivElement>(null)
  useEntrance(ref)

  return (
    <div
      ref={ref}
      className={cn(
        // Phones: one column, about as wide as a phone
        'grid w-full max-w-md gap-5',
        // Desktop: hero and form side by side, the form a fixed width on big screens
        'md:max-w-5xl md:grid-cols-2 md:items-center md:gap-8 lg:grid-cols-[minmax(0,1fr)_27rem] lg:gap-12',
      )}
    >
      <AuthHero {...hero} />
      {children}
    </div>
  )
}

/** The hero comes in first, then the form, and the stickers pop on at the end. */
function useEntrance(ref: RefObject<HTMLDivElement | null>) {
  useGSAP(
    () => {
      if (!ref.current) return
      const lessMotion = prefersReducedMotion()

      gsap
        .timeline({ defaults: { opacity: 0, clearProps: 'opacity,transform' } })
        .from(ref.current.children, {
          y: lessMotion ? 0 : 20,
          duration: DURATION.slow,
          ease: EASE.out,
          stagger: 0.08,
        })
        .from(
          '[data-sticker]',
          {
            scale: lessMotion ? 1 : 0.5,
            duration: 0.4,
            ease: EASE.pop,
            stagger: 0.07,
          },
          0.2,
        )
    },
    { scope: ref },
  )
}

function AuthHero({ palette, pattern, tagline }: HeroProps) {
  return (
    <section
      className={cn(
        'relative flex flex-col overflow-hidden rounded-3xl border-2 border-ink bg-linear-to-br shadow-pop',
        // Desktop: a tall poster, never shorter than the form next to it
        'md:min-h-[36rem] md:self-stretch',
        getPalette(palette).cover,
      )}
    >
      <Pattern name={pattern} className="text-ink/15" />
      {/* Soft translucent "suns" for depth */}
      <div
        aria-hidden="true"
        className="absolute -top-14 -right-12 size-44 rounded-full bg-white/30 md:-top-24 md:-right-20 md:size-80"
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-28 -left-20 hidden size-72 rounded-full bg-white/20 md:block"
      />

      {/* Desktop: logo at the top, stickers in the middle, tagline at the bottom */}
      <div className="relative flex flex-1 flex-col gap-4 p-5 sm:p-6 md:justify-between md:gap-8 md:p-10">
        {/* The logo on a white sticker */}
        <div
          data-sticker
          className="w-fit -rotate-2 rounded-2xl border-2 border-ink bg-white px-3 pb-0.5 shadow-pop-sm"
        >
          <Logo className="text-2xl md:text-3xl" />
        </div>

        {/* Stickers "stuck on" at different angles. Desktop only, so the
            phone banner stays short. */}
        <ul className="hidden flex-col items-end gap-3 md:flex">
          <li data-sticker>
            <Sticker tone="white" tilt="right" className="px-3.5 py-1 text-sm">
              Dates
            </Sticker>
          </li>
          <li data-sticker className="me-12">
            <Sticker tone="pink" tilt="left" className="px-3.5 py-1 text-sm">
              Photos
            </Sticker>
          </li>
          <li data-sticker className="me-4">
            <Sticker tone="sky" tilt="right" className="px-3.5 py-1 text-sm">
              Map
            </Sticker>
          </li>
        </ul>

        <p className="text-[1.75rem] leading-[1.05] font-black text-balance text-ink md:text-5xl">
          {tagline}
        </p>
      </div>
    </section>
  )
}
