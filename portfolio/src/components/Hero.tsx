import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useMotionValueEvent, useReducedMotion, useScroll, useSpring } from 'framer-motion'
import { chapters, type Chapter } from '../data/portfolioData'
import { jag } from '../lib/torn'
import Landing from './Landing'
import SideScene from './SideScene'

const INK = '#141414'
const N = chapters.length
const CHAPTER_VH = 130       // scroll distance per scene (vh) — slow, scroll-scrubbed transitions
const TS = 0.38              // share of each scene held still before the torn-paper tear starts
const INTRO_MS = 5200         // landing collage intro: dot → sweep → PORTFOLIO collage → settle

const clamp01 = (x: number) => Math.min(1, Math.max(0, x))
const ease = (x: number) => 1 - Math.pow(1 - clamp01(x), 3)
const easeInOut = (x: number) => { const t = clamp01(x); return t * t * (3 - 2 * t) }
const lerp = (a: number, b: number, t: number) => a + (b - a) * t

/* ── one scene ──────────────────────────────────────────────── */
interface SceneProps {
  ch: Chapter; seed: number; wordOpacity?: number; artGhost?: number; artOpacity?: number
  tagsOpacity?: number; enter?: number; leave?: number
  /** intro progress for the landing collage (scene 0 only) */
  landingQ?: number
}
function Scene({ ch, seed, wordOpacity = 1, artGhost = 0, artOpacity = 1, tagsOpacity = 1, enter = 1, leave = 0, landingQ = 1 }: SceneProps) {
  /* scene zero is the PORTFOLIO landing collage */
  if (ch.key === 'portfolio') {
    return (
      <Landing ch={ch} q={landingQ}
        wordOpacity={wordOpacity}
        mascotOpacity={artOpacity}
        tagsOpacity={tagsOpacity}
        enter={enter} leave={leave} />
    )
  }
  /* chapters one to six: giant halftone word + die-cut sticker cutout */
  return (
    <SideScene ch={ch} seed={seed}
      wordOpacity={wordOpacity}
      artGhost={artGhost}
      artOpacity={artOpacity}
      tagsOpacity={tagsOpacity}
      enter={enter} leave={leave} />
  )
}

/* ── the hero ───────────────────────────────────────────────── */
export default function Hero() {
  const ref = useRef<HTMLElement>(null)
  const reduced = !!useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  /* Smooth the scroll progress so each notch of the wheel glides through the
     torn-paper tear instead of snapping to whole scenes. */
  const smooth = useSpring(scrollYProgress, { stiffness: 300, damping: 38, mass: 0.55, restDelta: 0.0002 })
  const [p, setP] = useState(0)
  const poly = useMemo(() => jag(9, 64, 1.7), [])

  /* The landing intro plays once on its own as the preloader lifts: the dot
     sweeps across the paper, draws the PORTFOLIO collage and settles. The
     landing then holds as scene zero until the user scrolls; scrolling tears
     through the six chapters (PROGRAMMER → … → JACK OF ALL TRADES). */
  const [intro, setIntro] = useState(0)
  const introSkip = useRef(false)
  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    if (v > 0.0005 && !introSkip.current) { introSkip.current = true; setIntro(1) }
  })
  useMotionValueEvent(smooth, 'change', (v) => setP(v))
  useEffect(() => {
    if (reduced) return
    let raf = 0
    let startedAt = 0
    let started = false
    const tick = (now: number) => {
      if (!startedAt) startedAt = now
      const k = introSkip.current ? 1 : Math.min(1, (now - startedAt) / INTRO_MS)
      setIntro(k)
      if (k < 1) raf = requestAnimationFrame(tick)
    }
    const begin = () => {
      if (started) return
      started = true
      startedAt = 0
      raf = requestAnimationFrame(tick)
    }
    window.addEventListener('site-loaded', begin)
    /* fallbacks: no preloader on the page, or an event that never arrives */
    if (!document.querySelector('.preloader')) begin()
    const fallback = window.setTimeout(begin, 2700)
    return () => {
      window.removeEventListener('site-loaded', begin)
      window.clearTimeout(fallback)
      cancelAnimationFrame(raf)
    }
  }, [reduced])

  const q = reduced ? 1 : clamp01(intro)
  const introDone = q >= 1
  const u = (Number.isFinite(p) ? clamp01(p) : 0) * N
  const i = Math.min(N - 1, Math.max(0, Math.floor(u)))
  const f = u - i
  const t = i < N - 1 ? clamp01((f - TS) / (1 - TS)) : 0
  const sheetY = 104 - easeInOut(t) * 116
  const clip = `polygon(${poly.map(([x, j]) => `${x.toFixed(2)}% ${(sheetY + j).toFixed(2)}%`).join(', ')}, 100% 135%, 0% 135%)`
  const edge = poly.map(([x, j]) => `${x.toFixed(2)},${(sheetY + j).toFixed(2)}`).join(' ')

  const current = Math.min(N - 1, i + (t > 0.5 ? 1 : 0))
  const onRed = chapters[current].theme === 'red'

  const jump = useCallback((idx: number) => {
    const el = ref.current; if (!el) return
    const scrollable = el.offsetHeight - window.innerHeight
    /* scroll progress spans the N chapters directly (the intro is independent) */
    const k = Math.min(N - 1, Math.max(0, idx))
    introSkip.current = true
    setIntro(1)
    const top = el.getBoundingClientRect().top + window.scrollY
    window.scrollTo({ top: top + ((k + 0.28) / N) * scrollable, behavior: reduced ? 'auto' : 'smooth' })
  }, [reduced])
  useEffect(() => {
    const h = (e: Event) => jump((e as CustomEvent<number>).detail)
    window.addEventListener('hero-jump', h as EventListener)
    return () => window.removeEventListener('hero-jump', h as EventListener)
  }, [jump])

  // Tell the persistent TopBar which surface colour the hero is showing right now.
  useEffect(() => {
    if (reduced) return
    window.dispatchEvent(new CustomEvent('hero-theme', { detail: onRed ? 'red' : 'paper' }))
  }, [onRed, reduced])

  // Reduced-motion hero is a stack of full-height scenes rather than a sticky scroller.
  useEffect(() => {
    if (!reduced) return
    let raf = 0
    const measure = () => {
      raf = 0
      const probe = Math.min(72, window.innerHeight * 0.12)
      let theme = 'paper'
      document.querySelectorAll<HTMLElement>('#hero [data-nav-theme]').forEach(el => {
        const r = el.getBoundingClientRect()
        if (r.top <= probe && r.bottom > probe) theme = el.dataset.navTheme ?? 'paper'
      })
      window.dispatchEvent(new CustomEvent('hero-theme', { detail: theme }))
    }
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(measure) }
    measure()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [reduced])

  if (reduced) {
    return (
      <section id="hero" ref={ref} aria-label="Portfolio chapters">
        <h1 className="sr-only">Dheeraj Mahapatra — Data Science &amp; Analytics Portfolio</h1>
        {chapters.map((ch, k) => (
          <div key={ch.key} data-nav-theme={ch.theme} className="relative h-screen min-h-[560px] overflow-hidden">
            <Scene ch={ch} seed={11 + k * 7} landingQ={1} />
          </div>
        ))}
      </section>
    )
  }

  // scroll choreography
  const leave = ease(t / 0.45)
  const enter = ease((t - 0.08) / 0.74)

  const railDot = onRed ? '#f6f1e7' : INK

  return (
    <section id="hero" ref={ref} style={{ height: `${N * CHAPTER_VH + 100}vh` }} className="relative" aria-label="Portfolio chapters">
      <h1 className="sr-only">Dheeraj Mahapatra — Data Science &amp; Analytics Portfolio</h1>
      <div className="sticky top-0 h-screen w-full overflow-hidden bg-paper">
        {/* scenes + torn-paper sheet transition */}
        <div className="absolute inset-0">
          <Scene ch={chapters[i]} seed={11 + i * 7}
            landingQ={q}
            wordOpacity={introDone ? 1 - ease(t / 0.28) : 1}
            leave={introDone ? leave : 0}
            tagsOpacity={introDone ? 1 - ease(t / 0.26) : 1} />
          {t > 0 && i < N - 1 && (
            <>
              <div className="absolute inset-0" style={{ clipPath: clip, WebkitClipPath: clip }}>
                <Scene ch={chapters[i + 1]} seed={11 + (i + 1) * 7}
                  wordOpacity={lerp(0.2, 1, ease((t - 0.34) / 0.46))}
                  artGhost={1 - ease((t - 0.4) / 0.5)}
                  artOpacity={lerp(0.55, 1, ease((t - 0.34) / 0.5))}
                  enter={enter}
                  tagsOpacity={ease((t - 0.72) / 0.26)} />
              </div>
              <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
                <polyline points={edge} fill="none" stroke="#ffffff" strokeWidth={9} vectorEffect="non-scaling-stroke"
                  style={{ filter: 'drop-shadow(0 -5px 7px rgba(40,10,0,.4))' }} />
                <polyline points={edge} fill="none" stroke="rgba(255,255,255,.72)" strokeWidth={2.4} vectorEffect="non-scaling-stroke"
                  transform="translate(0 -0.55)" strokeDasharray="16 7 3 9" />
                {/* curled flaps at the ends of the rising sheet */}
                <path d={`M0 ${sheetY + 1.2} C 2 ${sheetY - 2.4}, 6.6 ${sheetY - 3.8}, 10.4 ${sheetY - 1.8} C 7.8 ${sheetY + 0.3}, 4.2 ${sheetY + 1.8}, 0 ${sheetY + 4.4} Z`}
                  fill="#ffffff" stroke="rgba(50,25,10,.2)" strokeWidth={1.4} vectorEffect="non-scaling-stroke" />
                <path d={`M100 ${sheetY + 1.2} C 98 ${sheetY - 2.4}, 93.4 ${sheetY - 3.8}, 89.6 ${sheetY - 1.8} C 92.2 ${sheetY + 0.3}, 95.8 ${sheetY + 1.8}, 100 ${sheetY + 4.4} Z`}
                  fill="#ffffff" stroke="rgba(50,25,10,.2)" strokeWidth={1.4} vectorEffect="non-scaling-stroke" />
              </svg>
            </>
          )}
        </div>

        {/* chapter progress rail */}
        <nav aria-label="Hero chapters"
          className="absolute right-4 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-center gap-2.5 sm:flex"
          style={{ opacity: introDone ? 1 : 0, pointerEvents: introDone ? 'auto' : 'none', transition: 'opacity .45s ease' }}>
          {chapters.map((c, k) => {
            const on = k === current
            return (
              <button key={c.key} onClick={() => jump(k)} aria-label={`Go to chapter ${k + 1}: ${c.label}`} aria-current={on ? 'step' : undefined}
                className="group grid h-7 w-7 place-items-center" title={c.label} tabIndex={introDone ? undefined : -1}>
                <span className="block rounded-full transition-all duration-300 group-hover:scale-125"
                  style={{ width: on ? 7 : 6, height: on ? 26 : 6, background: on ? railDot : (onRed ? 'rgba(246,241,231,.45)' : 'rgba(20,20,20,.28)') }} />
              </button>
            )
          })}
        </nav>

        {/* chapter counter */}
        <div className="pointer-events-none absolute bottom-[2.2vh] right-4 z-30 hidden rounded-full bg-ink/75 px-2.5 py-1 font-mono text-[10px] leading-none tracking-[.22em] text-paper backdrop-blur-[2px] md:block"
          style={{ opacity: introDone ? 1 : 0, transition: 'opacity .4s' }}>
          {String(current + 1).padStart(2, '0')} / {String(N).padStart(2, '0')}
        </div>
      </div>
    </section>
  )
}
