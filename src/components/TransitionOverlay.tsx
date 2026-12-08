import { useMemo } from 'react'

import { GlassCard } from '@/components/liquid-glass'
import type { Career } from '@/data/careers'
import { useI18n } from '@/i18n'

const SPARKLES = ['✨', '⭐', '🌟', '💫', '🎈', '🎉', '💖', '🌈']

/** The moment a picked hero takes the screen, before their chat opens. */
export function TransitionOverlay({ career }: { career: Career }) {
  const { t } = useI18n()

  const sparkles = useMemo(
    () =>
      Array.from({ length: 26 }, (_, index) => ({
        id: index,
        glyph: SPARKLES[Math.floor(Math.random() * SPARKLES.length)],
        left: Math.random() * 100,
        top: Math.random() * 100,
        delay: Math.random() * 2,
        size: 16 + Math.random() * 26,
      })),
    [],
  )

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center overflow-hidden bg-[radial-gradient(120%_120%_at_50%_0%,#2b2350_0%,#1a1a2e_55%,#0f0f1e_100%)] px-6">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute -top-24 -left-20 size-80 rounded-full bg-grape/40 blur-3xl" />
        <div className="absolute top-1/3 -right-24 size-96 rounded-full bg-coral/30 blur-3xl" />
        <div className="absolute -bottom-28 left-1/4 size-80 rounded-full bg-teal/30 blur-3xl" />
      </div>

      {sparkles.map((sparkle) => (
        <span
          key={sparkle.id}
          aria-hidden
          className="sparkle absolute select-none"
          style={{
            left: `${sparkle.left}%`,
            top: `${sparkle.top}%`,
            fontSize: sparkle.size,
            animationDelay: `${sparkle.delay}s`,
          }}
        >
          {sparkle.glyph}
        </span>
      ))}

      <GlassCard
        className="relative flex w-full max-w-sm flex-col items-center gap-3 px-7 py-8 text-center"
        style={{ ['--glass-card-tint' as string]: '38%' }}
      >
        <img
          src={career.img}
          alt=""
          className="float-piece h-44 w-auto object-contain drop-shadow-[0_18px_30px_rgb(0_0_0/0.45)]"
        />
        <h2 className="font-display text-3xl font-extrabold text-white">{t(`career.${career.id}`)}</h2>
        <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-bold tracking-wide text-white/85 uppercase">
          {t(career.tagKey)}
        </span>

        <div className="mt-2 w-full">
          <div className="flex justify-center gap-1 text-sm font-extrabold tracking-[0.4em] text-white/80">
            {['L', 'O', 'A', 'D', 'I', 'N', 'G'].map((letter, index) => (
              <span key={letter + index} className="typing-dot" style={{ animationDelay: `${index * 0.1}s` }}>
                {letter}
              </span>
            ))}
          </div>
          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/15">
            <div className="h-full w-1/2 rounded-full bg-gradient-to-r from-sun via-coral to-grape [animation:loading-slide_1.1s_ease-in-out_infinite]" />
          </div>
        </div>
      </GlassCard>
    </div>
  )
}
