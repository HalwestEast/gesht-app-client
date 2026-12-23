import type { ReactNode } from 'react'
import type { PaletteName } from '@/lib/palettes'
import type { PatternName } from '@/lib/patterns'
import Logo from '@/components/logo'
import { Pattern } from '@/components/pop/Pattern'
import { Sticker } from '@/components/pop/Sticker'
import { getPalette } from '@/lib/palettes'
import { cn } from '@/lib/utils'

/*
 * The frame of the login and sign-up pages.
 * - Desktop (md and up): a tall, bright hero on the left, the form on the right.
 * - Phones: the hero shrinks to a short banner above the form.
 *
 *   <AuthLayout palette="citrus" pattern="bubbles"
 *     tagline="Plan trips with your people." description="...">
 *     <LoginForm />
 *   </AuthLayout>
 */
interface HeroProps {
  palette: PaletteName
  pattern: PatternName
  /** The big headline, e.g. "Plan trips with your people." */
  tagline: string
  /** One supporting line under the tagline */
  description: string
}

export function AuthLayout({
  children,
  ...hero
}: HeroProps & {
  /** The form card */
  children: ReactNode
}) {
  return (
    <div
      className={cn(
        // Phones: one column, about as wide as a phone
        'grid w-full max-w-md gap-5',
        // Desktop: hero and form side by side, the form a fixed width on big screens
        'md:max-w-5xl md:grid-cols-2 md:items-center md:gap-8 lg:grid-cols-[minmax(0,1fr)_27rem] lg:gap-12',
        // Pop in like the trip cards (skipped if the user prefers less motion)
        'motion-safe:animate-in motion-safe:fade-in motion-safe:zoom-in-95 motion-safe:slide-in-from-bottom-4 motion-safe:animation-duration-500 motion-safe:fill-mode-both',
      )}
    >
      <AuthHero {...hero} />
      {children}
    </div>
  )
}

function AuthHero({ palette, pattern, tagline, description }: HeroProps) {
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
        <div className="w-fit -rotate-2 rounded-2xl border-2 border-ink bg-white px-3 pb-0.5 shadow-pop-sm">
          <Logo className="text-2xl md:text-3xl" />
        </div>

        {/* Stickers "stuck on" at different angles. Desktop only, so the
            phone banner stays short. */}
        <ul className="hidden flex-col items-end gap-3 md:flex">
          <li>
            <Sticker tone="white" tilt="right" className="px-3.5 py-1 text-sm">
              Road trips
            </Sticker>
          </li>
          <li className="me-12">
            <Sticker tone="pink" tilt="left" className="px-3.5 py-1 text-sm">
              Weekend escapes
            </Sticker>
          </li>
          <li className="me-4">
            <Sticker tone="sky" tilt="right" className="px-3.5 py-1 text-sm">
              Group plans
            </Sticker>
          </li>
        </ul>

        <div>
          <p className="text-[1.75rem] leading-[1.05] font-black tracking-tight text-balance text-ink md:text-5xl">
            {tagline}
          </p>
          <p className="mt-2 max-w-sm text-sm font-semibold text-pretty text-ink/70 md:mt-4 md:text-base">
            {description}
          </p>
        </div>
      </div>
    </section>
  )
}
