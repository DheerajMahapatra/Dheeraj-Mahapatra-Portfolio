import { useEffect, useState } from 'react'

/* Halftone icons that burst out of the red dot, echoing the hero intro. */
const ICONS: { g: string; x: number; y: number; d: number; r: number }[] = [
  { g: '✦', x: -16, y: 1, d: 0.0, r: -10 },
  { g: '{ }', x: 16, y: -12, d: 0.05, r: 10 },
  { g: '◈', x: 21, y: 16, d: 0.1, r: 8 },
  { g: '</>', x: -13, y: -24, d: 0.15, r: -8 },
  { g: '▲', x: -27, y: 20, d: 0.2, r: 14 },
  { g: '◐', x: 5, y: 29, d: 0.25, r: -6 },
  { g: '✎', x: 30, y: -21, d: 0.3, r: 12 },
  { g: '#', x: -32, y: -13, d: 0.35, r: -10 },
  { g: '♪', x: 0, y: -32, d: 0.4, r: 6 },
  { g: '◆', x: -8, y: 31, d: 0.45, r: 10 },
]

type Phase = 'in' | 'out' | 'done'

/**
 * Short paper-sheet preloader: pulsing red dot → halftone icon burst →
 * lifts away. Scroll is locked only while it covers the page; it becomes
 * pointer-events-none the moment it starts leaving and is removed after.
 * Skipped entirely for prefers-reduced-motion.
 */
export default function Preloader() {
  const [phase, setPhase] = useState<Phase>(() =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'done' : 'in',
  )

  useEffect(() => {
    if (phase === 'done') return
    if (phase === 'in') {
      /* cover the page: lock scroll for the duration of the burst */
      const html = document.documentElement
      const prev = html.style.overflow
      html.style.overflow = 'hidden'
      const t = window.setTimeout(() => {
        /* tell the hero to start its dot → icon burst as the sheet lifts */
        window.dispatchEvent(new Event('site-loaded'))
        setPhase('out')
      }, 1750)
      return () => {
        window.clearTimeout(t)
        html.style.overflow = prev
      }
    }
    /* phase === 'out': already click-through — unmount once the lift finishes */
    const t = window.setTimeout(() => setPhase('done'), 700)
    return () => window.clearTimeout(t)
  }, [phase])

  if (phase === 'done') return null

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading portfolio"
      data-phase={phase}
      className={`preloader paper-surface fixed inset-0 z-[300] grid place-items-center overflow-hidden transition-[opacity,transform] duration-[650ms] ease-[cubic-bezier(.65,0,.2,1)] ${
        phase === 'out' ? 'pointer-events-none -translate-y-full opacity-0' : ''
      }`}
    >
      {/* centre: pulsing dot + radiating halftone icons */}
      <div className="relative grid h-0 w-0 place-items-center" aria-hidden>
        <span className="pre-dot block h-4 w-4 rounded-full bg-signal" />
        {ICONS.map((ic, i) => (
          <span
            key={ic.g}
            className="pre-icon absolute left-0 top-0 grid place-items-center rounded-full font-hand font-bold leading-none text-paper"
            style={{
              ['--x' as string]: `${(ic.x * 1.18).toFixed(1)}vmin`,
              ['--y' as string]: `${(ic.y * 1.18).toFixed(1)}vmin`,
              ['--r' as string]: `${ic.r}deg`,
              animationDelay: `${(0.14 + ic.d).toFixed(2)}s`,
              animationDuration: `${(1.32 + i * 0.03).toFixed(2)}s`,
            }}
          >
            {ic.g}
          </span>
        ))}
      </div>

      {/* corner captions */}
      <p className="pointer-events-none absolute bottom-6 left-5 font-mono text-[9px] uppercase tracking-[.24em] text-ink/55 sm:left-9">
        Dheeraj Mahapatra <span className="text-signal">✦</span> Portfolio
      </p>
      <p className="pointer-events-none absolute bottom-6 right-5 font-mono text-[9px] uppercase tracking-[.24em] text-ink/40 sm:right-9">
        Loading · 2026
      </p>

      {/* loading rule */}
      <span className="pointer-events-none absolute inset-x-0 bottom-0 block h-[3px] bg-ink/[.06]" aria-hidden>
        <span className="pre-bar block h-full w-full origin-left bg-signal" />
      </span>
    </div>
  )
}
