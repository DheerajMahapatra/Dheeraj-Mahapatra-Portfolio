import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useMotionValueEvent, useReducedMotion, useScroll } from 'framer-motion'
import { chapters, type Chapter } from '../data/portfolioData'
import { jag, ridge, ridgePoints } from '../lib/torn'
import Mascot from './Mascot'

const INK = '#141414'
const PAPER = '#F2EDE3'
const INTRO = 0.12            // share of hero scroll used by the dot → icons → scene intro
const TS = 0.6                // share of each chapter spent in the torn-paper transition
const N = chapters.length
const SEG = (1 - INTRO) / N

const clamp01 = (x: number) => Math.min(1, Math.max(0, x))
const ease = (x: number) => 1 - Math.pow(1 - clamp01(x), 3)
const lerp = (a: number, b: number, t: number) => a + (b - a) * t

/* ── permanent torn-paper "mountain" at the bottom ──────────── */
function Mound({ seed, red }: { seed: number; red: boolean }) {
  const pts = useMemo(() => ridge(seed), [seed])
  const line = pts.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(' ')
  const id = `ridge-${seed}`
  return (
    <svg className="pointer-events-none absolute inset-x-0 bottom-0 h-[26vh] w-full" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0.6" y2="1">
          {red ? (<><stop offset="0" stopColor="#f5502f" /><stop offset=".5" stopColor="#e8341c" /><stop offset="1" stopColor="#bf2410" /></>)
            : (<><stop offset="0" stopColor="#fbf7ef" /><stop offset=".55" stopColor="#ece6d9" /><stop offset="1" stopColor="#d5ccbb" /></>)}
        </linearGradient>
      </defs>
      {/* drop shadow + white torn-fibre rim */}
      <polyline points={line} fill="none" stroke="rgba(30,10,0,.28)" strokeWidth={10} vectorEffect="non-scaling-stroke" transform="translate(0 0.35)" opacity={0.55} />
      <polygon points={ridgePoints(pts)} fill={`url(#${id})`} />
      <polyline points={line} fill="none" stroke="#ffffff" strokeWidth={7} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
      <polyline points={line} fill="none" stroke="rgba(255,255,255,.7)" strokeWidth={2.2} vectorEffect="non-scaling-stroke" transform="translate(0 -0.45)" strokeDasharray="14 8 4 9" />
    </svg>
  )
}

/* ── curled white flap at a bottom corner of the screen ─────── */
function CornerCurl({ side }: { side: 'l' | 'r' }) {
  return (
    <svg viewBox="0 0 110 86" aria-hidden
      className={`pointer-events-none absolute bottom-0 z-[6] h-[8.5vh] max-h-[96px] min-h-[52px] w-auto ${side === 'l' ? 'left-0' : 'right-0 -scale-x-100'}`}>
      <defs>
        <linearGradient id={`curl-grad-${side}`} x1="0" y1="1" x2="0.9" y2="0">
          <stop offset="0" stopColor="#cfc7b8" /><stop offset=".4" stopColor="#ffffff" /><stop offset="1" stopColor="#f6f2ea" />
        </linearGradient>
      </defs>
      <path d="M0 86 C 0 54, 18 22, 60 0 C 38 26, 26 56, 24 86 Z" fill={`url(#curl-grad-${side})`} />
      <path d="M24 86 C 26 56, 38 26, 60 0 C 52 32, 50 60, 54 86 Z" fill="rgba(60,40,20,.22)" />
      <path d="M0 86 C 0 54, 18 22, 60 0" fill="none" stroke="#ffffff" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M24 86 C 26 56, 38 26, 60 0" fill="none" stroke="rgba(255,255,255,.8)" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

/* ── one chapter scene ──────────────────────────────────────── */
interface SceneProps {
  ch: Chapter; seed: number; wordOpacity?: number; mascotGhost?: number; mascotOpacity?: number
  tagsOpacity?: number; bob?: boolean; enter?: number; leave?: number
}
function Scene({ ch, seed, wordOpacity = 1, mascotGhost = 0, mascotOpacity = 1, tagsOpacity = 1, bob = false, enter = 1, leave = 0 }: SceneProps) {
  const paper = ch.theme === 'paper'
  const three = ch.lines.length > 2
  const maxLen = Math.max(...ch.lines.map(l => l.length))
  const f = three ? 9.2 : Math.min(14.4, 88 / (0.62 * maxLen))
  const fs = three ? 'clamp(40px, 9.2vw, 190px)' : `clamp(54px, ${f.toFixed(2)}vw, 320px)`
  const tagColor = paper ? PAPER : INK
  const wordShift = ['0vw', '0vw', '0vw']
  if (three) { wordShift[0] = '-3vw'; wordShift[1] = '5vw'; wordShift[2] = '-1vw' } else { wordShift[0] = '-1vw'; wordShift[1] = '2.8vw' }

  // choreography driven by the scroll transition: incoming content slides up & settles,
  // outgoing content drifts up and away while the torn sheet wipes across.
  const wordMove = `translateY(${((1 - enter) * 44 - leave * 34).toFixed(1)}px) scale(${(0.94 + 0.06 * enter - 0.03 * leave).toFixed(3)}) rotate(${((1 - enter) * -1.2).toFixed(2)}deg)`
  const mascotMove = `translate(-50%, ${((1 - enter) * 40 - leave * 22).toFixed(1)}px) scale(${(0.9 + 0.1 * enter).toFixed(3)})`
  const tagCount = ch.tags.length
  const tagIn = (k: number) => clamp01(tagsOpacity * (tagCount + 1.4) - k * 0.55)
  const edgeIn = clamp01(tagsOpacity * 2)

  return (
    <div className={`absolute inset-0 overflow-hidden ${paper ? 'paper-surface' : 'red-surface'}`}>
      {/* giant halftone word */}
      <div className={`absolute inset-x-0 flex justify-center px-3 ${three ? 'top-[10.5vh] sm:top-[8vh]' : 'top-[9.5vh]'}`}>
        <div className="relative text-center">
          <span aria-hidden
            className={`absolute -rotate-[5deg] whitespace-nowrap font-hand text-[clamp(22px,2.15vw,38px)] font-semibold leading-none ${three ? '-left-[6%] -top-[0.82em] sm:-left-[16%]' : 'left-[1%] -top-[1.35em]'}`}
            style={{ color: paper ? INK : PAPER, opacity: 0.92 }}>
            {ch.script}
          </span>
          <h2 className="sr-only">{ch.label}</h2>
          <div aria-hidden style={{ opacity: wordOpacity, transform: wordMove, transformOrigin: '50% 40%', willChange: 'transform' }}>
            {ch.lines.map((l, k) => (
              <div key={k} className={`giant ${paper ? 'giant-paper' : 'giant-red'}`}
                style={{ fontSize: fs, marginLeft: wordShift[k] }}>{l}</div>
            ))}
          </div>
        </div>
      </div>

      {/* portrait on his cube */}
      <div className="pointer-events-none absolute bottom-[13.5vh] left-1/2 h-[50vh] min-h-[300px] max-h-[600px]"
        style={{ aspectRatio: '690 / 1102', opacity: mascotOpacity, transform: mascotMove, willChange: 'transform' }}>
        <div className={`h-full w-full ${bob ? 'mascot-bob' : ''}`}
          style={mascotGhost > 0.01 ? { filter: `grayscale(${mascotGhost.toFixed(3)}) opacity(${(1 - 0.32 * mascotGhost).toFixed(3)})` } : undefined}>
          {/* the mascot acts out the background word: think → laptop → sketch → cube → read → cards */}
          <Mascot pose={ch.pose} className="h-full w-full" />
        </div>
      </div>

      {/* torn mountain + curled corner flaps */}
      <Mound seed={seed} red={paper} />
      <CornerCurl side="l" />
      <CornerCurl side="r" />

      {/* handwritten tags at the very bottom (staggered in) */}
      <ul className="absolute inset-x-0 bottom-[2.4vh] z-10 flex flex-wrap items-center justify-center gap-x-1.5 gap-y-1 px-3 font-hand text-[clamp(13px,2.2vw,26px)] font-semibold leading-none sm:gap-x-2.5"
        style={{ color: tagColor, textShadow: paper ? '0 1px 3px rgba(90,10,0,.45)' : '0 1px 0 rgba(255,255,255,.4)' }}>
        <li aria-hidden className="text-[.62em]" style={{ opacity: edgeIn * 0.9 }}>✦</li>
        {ch.tags.map((t, k) => {
          const o = tagIn(k)
          return (
            <Fragment key={t}>
              {k > 0 && <li aria-hidden className="mx-0.5 h-[1.05em] w-px bg-current sm:mx-1.5" style={{ opacity: o * 0.55 }} />}
              <li className="whitespace-nowrap" style={{ opacity: o, transform: `translateY(${((1 - o) * 10).toFixed(1)}px)` }}>{t}</li>
            </Fragment>
          )
        })}
        <li aria-hidden className="text-[.62em]" style={{ opacity: edgeIn * 0.9 }}>✦</li>
      </ul>
    </div>
  )
}

/* ── intro: halftone icons that fade in and drift out from the dot ── */
const ICONS: { g: string; x: number; y: number; s: number; d: number; r: number }[] = [
  { g: '✦', x: -15, y: 0, s: 58, d: 0.08, r: -10 },
  { g: '{ }', x: 15, y: -13, s: 66, d: 0.2, r: 10 },
  { g: '◈', x: 20, y: 15, s: 60, d: 0.26, r: 8 },
  { g: '</>', x: -12, y: -23, s: 68, d: 0.31, r: -8 },
  { g: '▲', x: -25, y: 19, s: 52, d: 0.36, r: 14 },
  { g: '◐', x: 5, y: 28, s: 48, d: 0.4, r: -6 },
  { g: '✎', x: 29, y: -21, s: 56, d: 0.44, r: 12 },
  { g: '#', x: -31, y: -12, s: 46, d: 0.47, r: -10 },
  { g: '♪', x: 0, y: -31, s: 50, d: 0.5, r: 6 },
  { g: '◆', x: -8, y: 30, s: 44, d: 0.52, r: 10 },
]

function IntroIcon({ ic, k }: { ic: typeof ICONS[number]; k: number }) {
  const size = `clamp(36px, ${(ic.s / 10.8).toFixed(1)}vmin, 74px)`
  const e = ease(k)
  return (
    <span aria-hidden
      className="absolute left-1/2 top-1/2 grid place-items-center rounded-full font-hand font-bold leading-none text-paper"
      style={{
        width: size, height: size, fontSize: `calc(${size} * 0.46)`,
        opacity: e,
        transform: `translate(calc(-50% + ${(ic.x * e).toFixed(2)}vmin), calc(-50% + ${(ic.y * e).toFixed(2)}vmin)) rotate(${(ic.r + e * (ic.r > 0 ? 28 : -28)).toFixed(1)}deg) scale(${0.45 + 0.55 * e})`,
        backgroundImage: 'radial-gradient(circle at 32% 26%, rgba(255,255,255,.4), transparent 52%), radial-gradient(circle, rgba(242,237,227,.55) 0 24%, transparent 27%), linear-gradient(150deg, #f65b3d, #e8341c 55%, #c9270f)',
        backgroundSize: '100% 100%, 5px 5px, 100% 100%',
        boxShadow: 'inset 0 -3px 0 rgba(90,8,0,.28), 0 10px 22px -6px rgba(170, 30, 10, .55)',
        textShadow: '0 1px 2px rgba(110,10,0,.5)',
      }}>{ic.g}</span>
  )
}

function Intro({ q }: { q: number }) {
  const layerOut = 1 - ease((q - 0.66) / 0.28)
  const dotScale = 1 + 0.4 * Math.sin(Math.min(1, q * 1.6) * Math.PI)
  return (
    <div className="pointer-events-none absolute inset-0 z-20" aria-hidden>
      <div className="absolute left-1/2 top-1/2" style={{ opacity: layerOut }}>
        <span className="intro-dot absolute left-0 top-0 block h-3.5 w-3.5 rounded-full bg-signal"
          style={{ transform: `translate(-50%, -50%) scale(${dotScale.toFixed(3)})`, opacity: 1 - ease((q - 0.56) / 0.24) }} />
        {ICONS.map((ic, n) => {
          const k = clamp01((q - ic.d) / 0.34)
          return k > 0 ? <IntroIcon key={n} ic={ic} k={k} /> : null
        })}
      </div>
    </div>
  )
}

/* ── the hero ───────────────────────────────────────────────── */
export default function Hero() {
  const ref = useRef<HTMLElement>(null)
  const reduced = !!useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const [p, setP] = useState(0)
  useMotionValueEvent(scrollYProgress, 'change', setP)
  const poly = useMemo(() => jag(9, 64, 1.7), [])

  /* The intro (dot → icon burst → title assembling) plays once on its own as the
     preloader lifts, so the landing screen is alive without any scrolling.
     Afterwards scroll drives the chapters across the full hero height:
     effective progress = INTRO (auto intro) + scroll × (1 − INTRO). */
  const [intro, setIntro] = useState(0)
  useEffect(() => {
    if (reduced) return
    const DUR = 1700
    let raf = 0
    let startedAt = 0
    let started = false
    const tick = (now: number) => {
      if (!startedAt) startedAt = now
      const k = Math.min(1, (now - startedAt) / DUR)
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
  const pe = INTRO * intro + p * (1 - INTRO)

  const q = clamp01(pe / INTRO)
  const introDone = q >= 1
  const u = Math.max(0, (pe - INTRO) / SEG)
  const i = Math.min(N - 1, Math.floor(u))
  const f = u - i
  const t = i < N - 1 ? clamp01((f - TS) / (1 - TS)) : 0
  const sheetY = 104 - ease(t) * 116
  const clip = `polygon(${poly.map(([x, j]) => `${x.toFixed(2)}% ${(sheetY + j).toFixed(2)}%`).join(', ')}, 100% 135%, 0% 135%)`
  const edge = poly.map(([x, j]) => `${x.toFixed(2)},${(sheetY + j).toFixed(2)}`).join(' ')
  const current = introDone ? Math.min(N - 1, i + (t > 0.5 ? 1 : 0)) : 0
  const onRed = chapters[current].theme === 'red'

  const jump = useCallback((i: number) => {
    const el = ref.current; if (!el) return
    const scrollable = el.offsetHeight - window.innerHeight
    /* intro plays automatically, so scroll progress only spans the N chapters */
    const k = Math.min(N - 1, Math.max(0, i))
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
        <div className="paper-surface relative h-[78vh] overflow-hidden" data-nav-theme="paper">
          <div className="absolute inset-0"><Intro q={0.66} /></div>
        </div>
        {chapters.map((ch, k) => (
          <div key={ch.key} data-nav-theme={ch.theme} className="relative h-screen min-h-[560px] overflow-hidden">
            <Scene ch={ch} seed={11 + k * 7} />
          </div>
        ))}
      </section>
    )
  }

  // intro choreography (chapter 0 assembling)
  const sceneIn = ease((q - 0.5) / 0.42)
  const baseWord = introDone ? 1 - ease(t / 0.28) : lerp(0.16, 1, ease((q - 0.6) / 0.34))
  const baseGhost = introDone ? 0 : 1 - ease((q - 0.64) / 0.3)
  const baseMascot = introDone ? 1 : lerp(0.5, 1, ease((q - 0.54) / 0.36))

  const railDot = onRed ? '#f6f1e7' : INK
  const leave = ease(t / 0.45)
  const enter = ease((t - 0.08) / 0.74)
  const introEnter = introDone ? 1 : ease((q - 0.48) / 0.5)

  return (
    <section id="hero" ref={ref} style={{ height: `${N * 100 + 100}vh` }} className="relative" aria-label="Portfolio chapters">
      <h1 className="sr-only">Dheeraj Mahapatra — Data Science &amp; Analytics Portfolio</h1>
      <div className="sticky top-0 h-screen w-full overflow-hidden bg-paper">
        {/* scenes + torn-paper sheet transition */}
        <div className="absolute inset-0" style={{ opacity: sceneIn }}>
          <Scene ch={chapters[i]} seed={11 + i * 7} wordOpacity={baseWord} mascotGhost={baseGhost} mascotOpacity={baseMascot}
            enter={introEnter} leave={introDone ? leave : 0}
            tagsOpacity={introDone ? 1 - ease(t / 0.26) : 0} bob={t < 0.04} />
          {t > 0 && i < N - 1 && (
            <>
              <div className="absolute inset-0" style={{ clipPath: clip, WebkitClipPath: clip }}>
                <Scene ch={chapters[i + 1]} seed={11 + (i + 1) * 7}
                  wordOpacity={lerp(0.2, 1, ease((t - 0.34) / 0.46))}
                  mascotGhost={1 - ease((t - 0.4) / 0.5)}
                  mascotOpacity={lerp(0.55, 1, ease((t - 0.34) / 0.5))}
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

        {/* intro overlay (dot + halftone icons) */}
        {!introDone && <Intro q={q} />}

        {/* chapter progress rail */}
        <nav aria-label="Hero chapters"
          className="absolute right-4 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-center gap-2.5 sm:flex"
          style={{ opacity: introDone ? 1 : 0, pointerEvents: introDone ? 'auto' : 'none', transition: 'opacity .45s ease' }}>
          {chapters.map((c, k) => {
            const on = k === current
            return (
              <button key={c.key} onClick={() => jump(k)} aria-label={`Go to chapter ${k + 1}: ${c.label}`} aria-current={on ? 'step' : undefined}
                className="group grid h-7 w-7 place-items-center" title={c.label}>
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
