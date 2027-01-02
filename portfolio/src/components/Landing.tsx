import { forwardRef, Fragment, memo, useEffect, useImperativeHandle, useRef } from 'react'
import { mascot, type Chapter } from '../data/portfolioData'
import { LANDING_RIDGE } from '../data/landingRidge'
import { applySceneLayer, setStyle, type SceneAnimState, type SceneHandle, type StyleCache } from '../lib/sceneAnim'
import { CornerCurl } from './PaperBits'

/* ── choreography maths ─────────────────────────────────────── */
const W = 1720, H = 994, CY = 497
const clamp01 = (x: number) => Math.min(1, Math.max(0, x))
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const easeOutCubic = (x: number) => 1 - Math.pow(1 - clamp01(x), 3)
const easeInOut = (x: number) => {
  const t = clamp01(x)
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
}
const easeOutBack = (x: number, s = 1.25) => {
  const t = clamp01(x)
  return 1 + (s + 1) * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2)
}
const invEaseInOut = (y: number) => {
  const t = clamp01(y)
  return t < 0.5 ? Math.cbrt(t / 4) : 1 - Math.cbrt(2 * (1 - t)) / 2
}

/* leading red dot: waits at the left anchor, then sweeps across the stage */
const DOT_X0 = 5.6, DOT_X1 = 92.4, DOT_Y = 42.3
const SW0 = 0.07, SW1 = 0.46
const sweepU = (q: number) => clamp01((q - SW0) / (SW1 - SW0))
const dotX = (q: number) => DOT_X0 + easeInOut(sweepU(q)) * (DOT_X1 - DOT_X0)
const qAtDotX = (x: number) => SW0 + invEaseInOut((x - DOT_X0) / (DOT_X1 - DOT_X0)) * (SW1 - SW0)

function dotPose(q: number) {
  const x = dotX(q)
  const y = DOT_Y + Math.sin(sweepU(q) * Math.PI * 3) * 0.7 * (sweepU(q) > 0 && sweepU(q) < 1 ? 1 : 0)
  const swell = 1 + 0.65 * Math.sin(clamp01((q - 0.015) / 0.075) * Math.PI)
  const settle = 1 - 0.22 * easeOutCubic(clamp01((q - SW0) / 0.08))
  const gone = clamp01((q - 0.545) / 0.045)
  return { x, y, s: swell * settle * (1 - 0.9 * gone), o: 1 - gone }
}

/* PORTFOLIO is set as two rows of giant halftone letters. During the intro
   the nine letters first pop along the sweeping chain, then settle into the
   two-row lockup behind the sticker. */
const WORD_ROWS = [['P', 'O', 'R', 'T'], ['F', 'O', 'L', 'I', 'O']]
const LETTERS = WORD_ROWS.flat()
const LETTER_COUNT = LETTERS.length
const CHAIN_POSE = [
  { x: 9.2, y: 46.3, s: 0.72, r: -6 },
  { x: 18.6, y: 44.7, s: 0.78, r: 5 },
  { x: 28.0, y: 46.9, s: 0.74, r: -4 },
  { x: 37.4, y: 45.2, s: 0.8, r: 6 },
  { x: 46.8, y: 47.0, s: 0.72, r: -5 },
  { x: 56.2, y: 44.9, s: 0.78, r: 5 },
  { x: 65.6, y: 46.8, s: 0.74, r: -5 },
  { x: 75.0, y: 45.0, s: 0.8, r: 4 },
  { x: 84.2, y: 46.4, s: 0.7, r: -6 },
]

function letterPose(i: number, q: number, fx: number, fy: number, sw: number, sh: number) {
  const ch = CHAIN_POSE[i]
  const t0 = Math.max(SW0 + 0.018, qAtDotX(ch.x + 2.8))
  const a = clamp01((q - t0) / 0.04)
  if (a <= 0) return null
  const pop = easeOutBack(a, 1.6)
  let tx = (ch.x / 100) * sw
  let ty = (ch.y / 100) * sh
  let sc = ch.s * (0.35 + 0.65 * pop)
  let rot = ch.r * (2 - pop)

  const delay = i * 0.0014
  const u1 = easeInOut(clamp01((q - (0.455 + delay)) / 0.115))
  if (u1 > 0) {
    const mx = 0.5 * sw + (fx - 0.5 * sw) * 0.86
    const my = 0.47 * sh + (fy - 0.47 * sh) * 0.86
    tx = lerp(tx, mx, u1); ty = lerp(ty, my, u1); sc = lerp(sc, 0.9, u1); rot = lerp(rot, 0, clamp01(u1 * 1.6))
    const u2 = easeOutBack(clamp01((q - (0.575 + delay * 0.6)) / 0.105), 1.1)
    if (u2 > 0) {
      tx = lerp(mx, fx, u2); ty = lerp(my, fy, u2); sc = lerp(0.9, 1, u2)
    }
  }
  return { dx: tx - fx, dy: ty - fy, r: rot, s: sc, o: clamp01(a * 1.6) }
}

/* ── mountain silhouette (sampled ridge profile, stage coordinates) ── */
const ridgeLine = LANDING_RIDGE.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(' ')
const redPoly = `0,600 ${ridgeLine} 100,600`

/* white torn-paper sheet peeking out behind the red ridge (big wedges in the valleys) */
const whiteLine = LANDING_RIDGE.map(([x, y], i) => {
  const g = (c: number, s: number, a: number) => a * Math.exp(-((x - c) ** 2) / (2 * s * s))
  const lift =
    0.75 + 0.3 * Math.sin(x * 1.9 + 0.4) + 0.22 * Math.sin(x * 5.3 + 1.7) +
    g(8.4, 2.3, 12) + g(65, 1.8, 5.5) + g(82.5, 2.4, 5.2) + g(94.5, 1.8, 10.5) +
    0.5 * Math.sin(i * 2.1 + 0.8)
  return `${x.toFixed(2)},${Math.max(1.5, y - Math.max(0.2, lift)).toFixed(2)}`
}).join(' ')
const whitePoly = `0,600 ${whiteLine} 100,600`

export interface LandingProps {
  ch: Chapter
  /** true while the auto intro plays; false renders the resting landing */
  live?: boolean
}

/**
 * Landing chapter — the reference-style hero: giant red halftone PORTFOLIO
 * lettering behind the die-cut sticker, hand lettering, a torn red mountain
 * and handwritten tags. It carries the auto-playing intro (delivered dot →
 * sweeping letter chain → lockup → sticker → mountain). The intro is updated
 * imperatively through `apply()` so its frames never re-render React.
 */
const Landing = forwardRef<SceneHandle, LandingProps>(function Landing({ ch, live = false }, ref) {
  const rootRef = useRef<HTMLDivElement>(null)
  const innerRef = useRef<HTMLDivElement>(null)
  const mountainRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const lettersRef = useRef<HTMLDivElement>(null)
  const letterRefs = useRef<(HTMLSpanElement | null)[]>([])
  const layoutRef = useRef<{ w: number; h: number; xs: number[]; ys: number[] } | null>(null)
  const craftRef = useRef<HTMLSpanElement>(null)
  const shadowRef = useRef<HTMLDivElement>(null)
  const mascotRef = useRef<HTMLDivElement>(null)
  const mascotImgRef = useRef<HTMLImageElement>(null)
  const dotRef = useRef<HTMLSpanElement>(null)
  const curlLRef = useRef<SVGSVGElement>(null)
  const curlRRef = useRef<SVGSVGElement>(null)
  const starLRef = useRef<HTMLLIElement>(null)
  const starRRef = useRef<HTMLLIElement>(null)
  const tagRefs = useRef<(HTMLLIElement | null)[]>([])
  const divRefs = useRef<(HTMLLIElement | null)[]>([])
  const cache = useRef<StyleCache>({})

  const tagCount = ch.tags.length

  /* font swaps / viewport changes alter the final letter boxes; remeasure lazily */
  useEffect(() => {
    const reset = () => { layoutRef.current = null }
    window.addEventListener('resize', reset)
    document.fonts?.ready.then(reset).catch(() => {})
    return () => window.removeEventListener('resize', reset)
  }, [])

  useImperativeHandle(ref, () => ({
    apply(a: SceneAnimState) {
      const c = cache.current
      applySceneLayer(c, rootRef.current, innerRef.current, a.sheet, a.sheetY)

      const liveNow = a.live
      const q = clamp01(a.landingQ)
      const enter = clamp01(a.enter)
      const leave = clamp01(a.leave)
      const wordOp = clamp01(a.wordOpacity)
      const tagsOp = clamp01(a.tagsOpacity)
      const mascotOp = clamp01(a.artOpacity)

      // scroll-driven transform shared by intro + leaving
      const stageT = `translate3d(-50%, -50%, 0) translate3d(0, ${((1 - enter) * 44 - leave * 34).toFixed(1)}px, 0) scale(${(0.94 + 0.06 * enter - 0.03 * leave).toFixed(3)})`
      setStyle(c, 'stage-t', stageRef.current, 'transform', stageT)
      setStyle(c, 'letters-o', lettersRef.current, 'opacity', wordOp.toFixed(3))

      if (liveNow) {
        /* ── auto intro dials ── */
        const dot = dotPose(q)
        const mIn = clamp01((q - 0.585) / 0.055)
        const mGrow = easeOutCubic(clamp01((q - 0.585) / 0.22))
        const mColor = easeInOut(clamp01((q - 0.765) / 0.115))
        const mGray = 1 - mColor
        const mScale = 0.3 + 0.7 * mGrow
        const shadowOp = clamp01((q - 0.6) / 0.06) * (1 - clamp01((q - 0.735) / 0.075)) * 0.75
        const craftIn = easeOutCubic(clamp01((q - 0.6) / 0.07))
        const mRise = easeOutBack(clamp01((q - 0.7) / 0.175), 1.0)
        const mSx = 0.42 + 0.58 * mRise
        const mY = (1 - mRise) * 58
        const curlIn = easeOutCubic(clamp01((q - 0.72) / 0.14))
        const introTag = (k: number) => easeOutCubic(clamp01((q - (0.8 + k * 0.022)) / 0.06))
        const introEdge = easeOutCubic(clamp01((q - 0.79) / 0.06))

        setStyle(c, 'mt-t', mountainRef.current, 'transform', `translateX(-50%) translateY(${mY.toFixed(2)}%) scaleX(${mSx.toFixed(4)})`)
        setStyle(c, 'craft-o', craftRef.current, 'opacity', (craftIn * wordOp).toFixed(3))
        setStyle(c, 'craft-t', craftRef.current, 'transform', `rotate(-4deg) translate3d(0, ${((1 - craftIn) * 9).toFixed(1)}px, 0)`)
        setStyle(c, 'shadow-o', shadowRef.current, 'opacity', shadowOp.toFixed(3))
        setStyle(c, 'mascot-o', mascotRef.current, 'opacity', (mIn * mascotOp).toFixed(3))
        setStyle(c, 'mascot-t', mascotRef.current, 'transform', `translateX(-50%) scale(${mScale.toFixed(4)})`)
        setStyle(c, 'mimg-f', mascotImgRef.current, 'filter',
          `grayscale(${(mGray * 100).toFixed(1)}%) contrast(${(1 + 0.07 * mGray).toFixed(3)}) brightness(${(1 - 0.03 * mGray).toFixed(3)})`)
        setStyle(c, 'curl-l', curlLRef.current, 'opacity', curlIn.toFixed(3))
        setStyle(c, 'curl-r', curlRRef.current, 'opacity', curlIn.toFixed(3))

        if (dotRef.current) {
          setStyle(c, 'dot-l', dotRef.current, 'left', `${dot.x.toFixed(2)}%`)
          setStyle(c, 'dot-t', dotRef.current, 'top', `${dot.y.toFixed(2)}%`)
          setStyle(c, 'dot-o', dotRef.current, 'opacity', dot.o.toFixed(3))
          setStyle(c, 'dot-s', dotRef.current, 'transform', `translate(-50%, -50%) scale(${dot.s.toFixed(3)})`)
        }

        // handwritten tags
        setStyle(c, 'tag-sl', starLRef.current, 'opacity', (introEdge * 0.9 * tagsOp).toFixed(3))
        setStyle(c, 'tag-sr', starRRef.current, 'opacity', (introEdge * 0.9 * tagsOp).toFixed(3))
        for (let k = 0; k < tagCount; k++) {
          const it = introTag(k)
          const o = it * tagsOp
          const el = tagRefs.current[k]
          setStyle(c, `tag-o${k}`, el, 'opacity', o.toFixed(3))
          setStyle(c, `tag-t${k}`, el, 'transform', `translate3d(0, ${((1 - it) * 10).toFixed(1)}px, 0)`)
          const dv = divRefs.current[k]
          if (dv) setStyle(c, `tag-d${k}`, dv, 'opacity', (it * 0.55 * tagsOp).toFixed(3))
        }

        // PORTFOLIO letters (composited transforms on the halftone glyphs)
        const stage = stageRef.current
        if (stage) {
          let L = layoutRef.current
          if (!L) {
            const sw = stage.clientWidth || W
            const sh = stage.clientHeight || H
            const xs: number[] = []
            const ys: number[] = []
            for (let i = 0; i < LETTER_COUNT; i++) {
              const el = letterRefs.current[i]
              if (!el) { xs.push(sw / 2); ys.push(sh / 2); continue }
              let x = el.offsetLeft + el.offsetWidth / 2
              let y = el.offsetTop + el.offsetHeight / 2
              let p = el.offsetParent as HTMLElement | null
              while (p && p !== stage) {
                x += p.offsetLeft
                y += p.offsetTop
                p = p.offsetParent as HTMLElement | null
              }
              xs.push(x)
              ys.push(y)
            }
            L = { w: sw, h: sh, xs, ys }
            layoutRef.current = L
          }
          c['letters-live'] = '1'
          for (let i = 0; i < LETTER_COUNT; i++) {
            const g = letterRefs.current[i]
            if (!g) continue
            const pose = letterPose(i, q, L.xs[i], L.ys[i], L.w, L.h)
            if (!pose) {
              setStyle(c, `lt-o${i}`, g, 'opacity', '0')
              setStyle(c, `lt-v${i}`, g, 'visibility', 'hidden')
            } else {
              setStyle(c, `lt-o${i}`, g, 'opacity', pose.o.toFixed(3))
              setStyle(c, `lt-v${i}`, g, 'visibility', 'visible')
              setStyle(c, `lt-t${i}`, g, 'transform',
                `translate3d(${pose.dx.toFixed(2)}px, ${pose.dy.toFixed(2)}px, 0) rotate(${pose.r.toFixed(2)}deg) scale(${pose.s.toFixed(4)})`)
            }
          }
        }
      } else {
        /* ── resting landing (scroll-out only) ── */
        if (c['letters-live'] === '1') {
          c['letters-live'] = '0'
          for (let i = 0; i < LETTER_COUNT; i++) {
            const g = letterRefs.current[i]
            if (!g) continue
            g.style.transform = ''
            g.style.opacity = ''
            g.style.visibility = ''
            delete c[`lt-t${i}`]; delete c[`lt-o${i}`]; delete c[`lt-v${i}`]
          }
        }
        setStyle(c, 'mt-t', mountainRef.current, 'transform', 'translateX(-50%) translateY(0%) scaleX(1)')
        setStyle(c, 'craft-o', craftRef.current, 'opacity', wordOp.toFixed(3))
        setStyle(c, 'craft-t', craftRef.current, 'transform', 'rotate(-4deg) translate3d(0, 0px, 0)')
        setStyle(c, 'shadow-o', shadowRef.current, 'opacity', '0')
        setStyle(c, 'mascot-o', mascotRef.current, 'opacity', mascotOp.toFixed(3))
        setStyle(c, 'mascot-t', mascotRef.current, 'transform', 'translateX(-50%) scale(1)')
        setStyle(c, 'mimg-f', mascotImgRef.current, 'filter', '')
        setStyle(c, 'curl-l', curlLRef.current, 'opacity', '1')
        setStyle(c, 'curl-r', curlRRef.current, 'opacity', '1')
        if (dotRef.current) setStyle(c, 'dot-o', dotRef.current, 'opacity', '0')
        setStyle(c, 'tag-sl', starLRef.current, 'opacity', (0.9 * tagsOp).toFixed(3))
        setStyle(c, 'tag-sr', starRRef.current, 'opacity', (0.9 * tagsOp).toFixed(3))
        for (let k = 0; k < tagCount; k++) {
          const el = tagRefs.current[k]
          setStyle(c, `tag-o${k}`, el, 'opacity', tagsOp.toFixed(3))
          setStyle(c, `tag-t${k}`, el, 'transform', 'translate3d(0, 0px, 0)')
          const dv = divRefs.current[k]
          if (dv) setStyle(c, `tag-d${k}`, dv, 'opacity', (0.55 * tagsOp).toFixed(3))
        }
      }
    },
  }))

  return (
    <div ref={rootRef} data-landing={live ? 'intro' : 'ready'} className="hero-layer absolute inset-0 isolate">
      <div ref={innerRef} className={`landing absolute inset-0 overflow-hidden paper-surface ${live ? 'is-live' : ''}`}>
        {/* torn red mountain, rising from the bottom */}
        <div ref={mountainRef} className="land-mountain" aria-hidden>
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="land-mountain-svg">
            <defs>
              <linearGradient id="land-mt-grad" gradientUnits="userSpaceOnUse" x1="12" y1="66" x2="46" y2="104">
                <stop offset="0" stopColor="#f14a2c" />
                <stop offset=".45" stopColor="#e8341c" />
                <stop offset="1" stopColor="#c4240f" />
              </linearGradient>
            </defs>
            <polygon points={whitePoly} fill="rgba(40,15,5,.28)" transform="translate(0 0.7)" />
            <polygon points={whitePoly} fill="#f8f3e9" />
            <polygon points={redPoly} fill="url(#land-mt-grad)" />
            <polyline points={ridgeLine} fill="none" stroke="rgba(255,255,255,.85)" strokeWidth="2.2" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
          </svg>
        </div>

        {/* stage: giant PORTFOLIO letters + hand lettering + sticker */}
        <div ref={stageRef} className="land-stage">
          <div ref={lettersRef} className="land-word" aria-hidden data-landing-word>
            {WORD_ROWS.map((row, r) => (
              <div key={r} className="land-word-row">
                {row.map((ch, c) => {
                  const idx = r === 0 ? c : WORD_ROWS[0].length + c
                  return (
                    <span key={idx} ref={el => { letterRefs.current[idx] = el }}
                      className="giant giant-paper land-letter">{ch}</span>
                  )
                })}
              </div>
            ))}
          </div>

          <span ref={craftRef} className="land-craft" aria-hidden>{ch.script}</span>

          <div ref={shadowRef} className="land-mshadow" aria-hidden style={{ opacity: 0 }} />

          <div ref={mascotRef} className="land-mascot">
            <img ref={mascotImgRef} src={mascot.src} alt="" draggable={false} decoding="async" className="land-mascot-img" />
          </div>

          {live && <span ref={dotRef} className="intro-dot land-dot" data-intro-dot aria-hidden />}
        </div>

        {/* curled paper corners */}
        <CornerCurl ref={curlLRef} side="l" />
        <CornerCurl ref={curlRRef} side="r" />

        {/* handwritten tags at the very bottom */}
        <ul className="land-tags" style={{ color: '#f6f1e7', textShadow: '0 1px 3px rgba(90,10,0,.5)' }}>
          <li ref={starLRef} aria-hidden className="text-[.62em]" style={{ opacity: 0.9 }}>✦</li>
          {ch.tags.map((t, k) => (
            <Fragment key={t}>
              {k > 0 && <li ref={el => { divRefs.current[k] = el }} aria-hidden className="mx-0.5 h-[1.05em] w-px bg-current sm:mx-1.5" style={{ opacity: 0.55 }} />}
              <li ref={el => { tagRefs.current[k] = el }} className="whitespace-nowrap">{t}</li>
            </Fragment>
          ))}
          <li ref={starRRef} aria-hidden className="text-[.62em]" style={{ opacity: 0.9 }}>✦</li>
        </ul>
      </div>
    </div>
  )
})

export default memo(Landing)
