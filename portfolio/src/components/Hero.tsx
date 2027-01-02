import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { useReducedMotion } from 'framer-motion'
import { chapters, type Chapter } from '../data/portfolioData'
import { SHEET_JAG, type SceneHandle } from '../lib/sceneAnim'
import Landing from './Landing'
import SideScene from './SideScene'

const INK = '#141414'
const N = chapters.length
const CHAPTER_VH = 130       // scroll distance per scene (vh) — slow, scroll-scrubbed transitions
const TS = 0.38              // share of each scene held still before the torn-paper tear starts
const INTRO_MS = 5200        // landing collage intro: dot → sweep → PORTFOLIO collage → settle

const clamp01 = (x: number) => Math.min(1, Math.max(0, x))
const ease = (x: number) => 1 - Math.pow(1 - clamp01(x), 3)
const easeInOut = (x: number) => { const t = clamp01(x); return t * t * (3 - 2 * t) }
const lerp = (a: number, b: number, t: number) => a + (b - a) * t

/* Static geometry for the torn-paper edge. The SVG overlay is built once and
   only translated with the sheet, so scrolling never rebuilds its points. */
const EDGE_POINTS = SHEET_JAG.map(([x, j]) => `${x.toFixed(2)},${j.toFixed(2)}`).join(' ')
const FLAP_L = 'M0 1.2 C 2 -2.4, 6.6 -3.8, 10.4 -1.8 C 7.8 0.3, 4.2 1.8, 0 4.4 Z'
const FLAP_R = 'M100 1.2 C 98 -2.4, 93.4 -3.8, 89.6 -1.8 C 92.2 0.3, 95.8 1.8, 100 4.4 Z'

interface UiState {
  index: number
  showIncoming: boolean
  current: number
  live: boolean
}

/* ── the hero ───────────────────────────────────────────────── */
export default function Hero() {
  const ref = useRef<HTMLElement>(null)
  const reduced = !!useReducedMotion()

  const baseRef = useRef<SceneHandle | null>(null)
  const incomingRef = useRef<SceneHandle | null>(null)
  const edgeRef = useRef<HTMLDivElement>(null)
  const edgeCache = useRef({ y: '', vis: 'hidden' })

  const metricsRef = useRef({ top: 0, scrollable: 1 })
  const frameRef = useRef({ progress: 0, introQ: reduced ? 1 : 0, live: !reduced })
  const uiRef = useRef<UiState>({ index: 0, showIncoming: false, current: 0, live: !reduced })

  const [index, setIndex] = useState(0)
  const [showIncoming, setShowIncoming] = useState(false)
  const [current, setCurrent] = useState(0)
  const [live, setLive] = useState(!reduced)

  /* Scroll / intro values are written straight to the scene handles. React
     state only changes on scene boundaries, chapter counter flips and when
     the landing intro finishes. */
  const applyHandles = useCallback((i: number, t: number, q: number, liveNow: boolean) => {
    const introDone = !liveNow
    const leave = ease(t / 0.45)
    const enter = ease((t - 0.08) / 0.74)
    const sheetY = 104 - easeInOut(t) * 116

    const base = baseRef.current
    if (base) {
      base.apply({
        live: liveNow,
        landingQ: liveNow ? q : 1,
        wordOpacity: introDone ? 1 - ease(t / 0.28) : 1,
        artGhost: 0,
        artOpacity: 1,
        tagsOpacity: introDone ? 1 - ease(t / 0.26) : 1,
        enter: 1,
        leave: introDone ? leave : 0,
        sheet: false,
        sheetY: 0,
      })
    }

    const showEdge = t > 0 && i < N - 1
    const incoming = incomingRef.current
    if (showEdge && incoming) {
      incoming.apply({
        live: false,
        landingQ: 1,
        wordOpacity: lerp(0.2, 1, ease((t - 0.34) / 0.46)),
        artGhost: 1 - ease((t - 0.4) / 0.5),
        artOpacity: lerp(0.55, 1, ease((t - 0.34) / 0.5)),
        tagsOpacity: ease((t - 0.72) / 0.26),
        enter,
        leave: 0,
        sheet: true,
        sheetY,
      })
    }

    const edge = edgeRef.current
    if (edge) {
      const ec = edgeCache.current
      if (showEdge) {
        const y = `translate3d(0, ${sheetY.toFixed(2)}vh, 0)`
        if (ec.y !== y) { ec.y = y; edge.style.transform = y }
        if (ec.vis !== 'visible') { ec.vis = 'visible'; edge.style.visibility = 'visible' }
      } else if (ec.vis !== 'hidden') {
        ec.vis = 'hidden'
        edge.style.visibility = 'hidden'
      }
    }
  }, [])

  const applyFrame = useCallback(() => {
    const fs = frameRef.current
    const progress = clamp01(fs.progress)

    /* any real scroll takes over from the auto intro */
    if (fs.live && progress > 0.0005) {
      fs.live = false
      fs.introQ = 1
    }

    const u = progress * N
    const i = Math.min(N - 1, Math.max(0, Math.floor(u)))
    const f = u - i
    const t = i < N - 1 ? clamp01((f - TS) / (1 - TS)) : 0
    const cur = Math.min(N - 1, i + (t > 0.5 ? 1 : 0))
    const show = t > 0 && i < N - 1

    const ui = uiRef.current
    if (i !== ui.index || show !== ui.showIncoming || cur !== ui.current || fs.live !== ui.live) {
      uiRef.current = { index: i, showIncoming: show, current: cur, live: fs.live }
      /* commit the (rare) structural change before paint so scenes mount / swap in sync */
      flushSync(() => {
        setIndex(i)
        setShowIncoming(show)
        setCurrent(cur)
        setLive(fs.live)
      })
      return
    }

    applyHandles(i, t, fs.introQ, fs.live)
  }, [applyHandles])

  /* paint freshly mounted / swapped scenes before the browser paints */
  useLayoutEffect(() => {
    if (reduced) return
    applyFrame()
  }, [reduced, index, showIncoming, current, live, applyFrame])

  /* landing intro: plays once after the preloader lifts */
  useEffect(() => {
    if (reduced) return
    let raf = 0
    let started = false
    let startedAt = 0

    const tick = (now: number) => {
      const fs = frameRef.current
      if (!fs.live) return
      if (!startedAt) startedAt = now
      const k = Math.min(1, (now - startedAt) / INTRO_MS)
      if (k >= 1) {
        fs.live = false
        fs.introQ = 1
        applyFrame()
        return
      }
      fs.introQ = k
      applyFrame()
      raf = requestAnimationFrame(tick)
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
  }, [reduced, applyFrame])

  /* decode every sticker while the landing intro plays so a new scene never pops in late */
  useEffect(() => {
    if (reduced) return
    let started = false
    const preload = () => {
      if (started) return
      started = true
      chapters.forEach(c => {
        if (c.key === 'portfolio' || !c.art?.src) return
        const img = new Image()
        img.decoding = 'async'
        img.src = c.art.src
        img.decode?.().catch(() => {})
      })
    }
    window.addEventListener('site-loaded', preload)
    if (!document.querySelector('.preloader')) preload()
    const fallback = window.setTimeout(preload, 2700)
    return () => {
      window.removeEventListener('site-loaded', preload)
      window.clearTimeout(fallback)
    }
  }, [reduced])

  /* native scroll → one coalesced rAF paint (no per-frame React renders) */
  useEffect(() => {
    if (reduced) return
    let raf = 0

    const measure = () => {
      const el = ref.current
      if (!el) return
      metricsRef.current = {
        top: el.getBoundingClientRect().top + window.scrollY,
        scrollable: Math.max(1, el.offsetHeight - window.innerHeight),
      }
    }
    const readProgress = () => {
      const { top, scrollable } = metricsRef.current
      return clamp01((window.scrollY - top) / scrollable)
    }
    const onScroll = () => {
      if (raf) return
      raf = requestAnimationFrame(() => {
        raf = 0
        frameRef.current.progress = readProgress()
        applyFrame()
      })
    }
    const onResize = () => {
      measure()
      frameRef.current.progress = readProgress()
      applyFrame()
    }

    measure()
    frameRef.current.progress = readProgress()
    applyFrame()

    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onResize)
    return () => {
      if (raf) cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)
    }
  }, [reduced, applyFrame])

  const jump = useCallback((idx: number) => {
    const el = ref.current; if (!el) return
    const scrollable = Math.max(1, el.offsetHeight - window.innerHeight)
    /* scroll progress spans the N chapters directly (the intro is independent) */
    const k = Math.min(N - 1, Math.max(0, idx))
    if (!reduced) {
      const fs = frameRef.current
      if (fs.live) {
        fs.live = false
        fs.introQ = 1
        applyFrame()
      }
    }
    const top = el.getBoundingClientRect().top + window.scrollY
    window.scrollTo({ top: top + ((k + 0.28) / N) * scrollable, behavior: reduced ? 'auto' : 'smooth' })
  }, [reduced, applyFrame])
  useEffect(() => {
    const h = (e: Event) => jump((e as CustomEvent<number>).detail)
    window.addEventListener('hero-jump', h as EventListener)
    return () => window.removeEventListener('hero-jump', h as EventListener)
  }, [jump])

  // Tell the persistent TopBar which surface colour the hero is showing right now.
  useEffect(() => {
    if (reduced) return
    const onRed = chapters[current].theme === 'red'
    window.dispatchEvent(new CustomEvent('hero-theme', { detail: onRed ? 'red' : 'paper' }))
  }, [current, reduced])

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
            <Scene ch={ch} seed={11 + k * 7} />
          </div>
        ))}
      </section>
    )
  }

  const onRed = chapters[current].theme === 'red'
  const railDot = onRed ? '#f6f1e7' : INK

  const baseChapter = chapters[index]
  const sceneEls: ReactNode[] = [
    baseChapter.key === 'portfolio'
      ? <Landing key={baseChapter.key} ref={el => { baseRef.current = el }} ch={baseChapter} live={live} />
      : <SideScene key={baseChapter.key} ref={el => { baseRef.current = el }} ch={baseChapter} seed={11 + index * 7} />,
  ]
  if (showIncoming && index < N - 1) {
    const next = chapters[index + 1]
    sceneEls.push(
      next.key === 'portfolio'
        ? <Landing key={next.key} ref={el => { incomingRef.current = el }} ch={next} live={false} />
        : <SideScene key={next.key} ref={el => { incomingRef.current = el }} ch={next} seed={11 + (index + 1) * 7} />
    )
  }

  return (
    <section id="hero" ref={ref} style={{ height: `${N * CHAPTER_VH + 100}vh` }} className="relative" aria-label="Portfolio chapters">
      <h1 className="sr-only">Dheeraj Mahapatra — Data Science &amp; Analytics Portfolio</h1>
      <div className="sticky top-0 h-screen w-full overflow-hidden bg-paper">
        {/* scenes + torn-paper sheet transition */}
        <div className="absolute inset-0">
          {sceneEls}

          {/* static torn edge + curled flaps, moved as one GPU layer with the sheet */}
          <div ref={edgeRef} aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{ visibility: 'hidden', transform: 'translate3d(0, 104vh, 0)', willChange: 'transform' }}>
            <svg className="block h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
              <polyline points={EDGE_POINTS} fill="none" stroke="#ffffff" strokeWidth={9} vectorEffect="non-scaling-stroke"
                style={{ filter: 'drop-shadow(0 -5px 7px rgba(40,10,0,.4))' }} />
              <polyline points={EDGE_POINTS} fill="none" stroke="rgba(255,255,255,.72)" strokeWidth={2.4} vectorEffect="non-scaling-stroke"
                transform="translate(0 -0.55)" strokeDasharray="16 7 3 9" />
              <path d={FLAP_L} fill="#ffffff" stroke="rgba(50,25,10,.2)" strokeWidth={1.4} vectorEffect="non-scaling-stroke" />
              <path d={FLAP_R} fill="#ffffff" stroke="rgba(50,25,10,.2)" strokeWidth={1.4} vectorEffect="non-scaling-stroke" />
            </svg>
          </div>
        </div>

        {/* chapter progress rail */}
        <nav aria-label="Hero chapters"
          className="absolute right-4 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-center gap-2.5 sm:flex"
          style={{ opacity: live ? 0 : 1, pointerEvents: live ? 'none' : 'auto', transition: 'opacity .45s ease' }}>
          {chapters.map((c, k) => {
            const on = k === current
            return (
              <button key={c.key} onClick={() => jump(k)} aria-label={`Go to chapter ${k + 1}: ${c.label}`} aria-current={on ? 'step' : undefined}
                className="group grid h-7 w-7 place-items-center" title={c.label} tabIndex={live ? -1 : undefined}>
                <span className="block rounded-full transition-all duration-300 group-hover:scale-125"
                  style={{ width: on ? 7 : 6, height: on ? 26 : 6, background: on ? railDot : (onRed ? 'rgba(246,241,231,.45)' : 'rgba(20,20,20,.28)') }} />
              </button>
            )
          })}
        </nav>

        {/* chapter counter */}
        <div className="pointer-events-none absolute bottom-[2.2vh] right-4 z-30 hidden rounded-full bg-ink/75 px-2.5 py-1 font-mono text-[10px] leading-none tracking-[.22em] text-paper backdrop-blur-[2px] md:block"
          style={{ opacity: live ? 0 : 1, transition: 'opacity .4s' }}>
          {String(current + 1).padStart(2, '0')} / {String(N).padStart(2, '0')}
        </div>
      </div>
    </section>
  )
}

/* ── static scene wrapper for the reduced-motion stack ─────── */
function Scene({ ch, seed }: { ch: Chapter; seed: number }) {
  if (ch.key === 'portfolio') return <Landing ch={ch} live={false} />
  return <SideScene ch={ch} seed={seed} />
}
