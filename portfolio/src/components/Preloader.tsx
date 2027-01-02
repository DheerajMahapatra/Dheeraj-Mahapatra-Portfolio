import { useEffect, useState } from 'react'

type Phase = 'in' | 'out' | 'done'

const HOLD = 1500   // ms the red dot breathes at the centre of the paper
const OUT = 560     // ms for the dot to slide to the landing anchor + the sheet to dissolve

/**
 * Paper-sheet preloader matching the reference intro: a cream sheet with a
 * single pulsing red dot. When the hold ends the dot jumps to the left anchor
 * spot where the hero's intro picks it up, and the sheet dissolves so the
 * hand-over is seamless. Scroll is locked only while it covers the page; it
 * becomes pointer-events-none the moment it starts leaving and is removed
 * after. Skipped entirely for prefers-reduced-motion.
 */
export default function Preloader() {
  const [phase, setPhase] = useState<Phase>(() =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'done' : 'in',
  )

  useEffect(() => {
    if (phase === 'done') return
    if (phase === 'in') {
      /* cover the page: lock scroll while the dot holds */
      const html = document.documentElement
      const prev = html.style.overflow
      html.style.overflow = 'hidden'
      const t = window.setTimeout(() => {
        /* tell the hero to start its intro as the dot jumps to the left anchor */
        window.dispatchEvent(new Event('site-loaded'))
        setPhase('out')
      }, HOLD)
      return () => {
        window.clearTimeout(t)
        html.style.overflow = prev
      }
    }
    /* phase === 'out': already click-through — unmount once the jump + dissolve finish */
    const t = window.setTimeout(() => setPhase('done'), OUT)
    return () => window.clearTimeout(t)
  }, [phase])

  if (phase === 'done') return null

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading portfolio"
      data-phase={phase}
      className={`preloader paper-surface fixed inset-0 z-[300] overflow-hidden transition-opacity duration-[260ms] ease-out ${
        phase === 'out' ? 'pointer-events-none opacity-0 [transition-delay:280ms]' : ''
      }`}
    >
      <span className="pre-dot" aria-hidden />
    </div>
  )
}
