import { forwardRef, Fragment, memo, useImperativeHandle, useRef } from 'react'
import { mascot, type Chapter } from '../data/portfolioData'
import { LANDING_RIDGE } from '../data/landingRidge'
import { applySceneLayer, setStyle, type SceneAnimState, type SceneHandle, type StyleCache } from '../lib/sceneAnim'
import { CLUSTERS, ClusterArt, type ClusterDef } from './LandingArt'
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

/* where each letter cluster floats while the chain sweeps across */
const CHAIN: Record<string, { x: number; y: number; s: number; r: number }> = {
  O3: { x: 7.8, y: 46.8, s: 0.78, r: -8 },
  I: { x: 13.8, y: 44.8, s: 0.92, r: 6 },
  O2: { x: 21.5, y: 47.0, s: 0.8, r: -5 },
  L: { x: 29.2, y: 46.0, s: 0.95, r: 7 },
  R: { x: 37.0, y: 47.4, s: 0.74, r: -5 },
  F: { x: 44.2, y: 45.6, s: 0.82, r: 5 },
  P: { x: 52.6, y: 46.8, s: 0.7, r: -6 },
  O1: { x: 60.2, y: 48.4, s: 0.72, r: 6 },
}
const CONVERGE_DELAY: Record<string, number> = { R: 0, L: 0.002, I: 0.002, F: 0.004, O1: 0.002, P: 0.006, O3: 0.008, O2: 0.01 }

function clusterPose(c: ClusterDef, q: number): { x: number; y: number; r: number; s: number; o: number } | null {
  const ch = CHAIN[c.key]
  const t0 = Math.max(SW0 + 0.03, qAtDotX(ch.x + 4.5))
  const a = clamp01((q - t0) / 0.045)
  if (a <= 0) return null
  const pop = easeOutBack(a, 1.6)
  let tx = (ch.x / 100) * W
  let ty = (ch.y / 100) * H
  let sc = ch.s * (0.35 + 0.65 * pop)
  let rot = ch.r * (2 - pop)

  const fx = c.x + c.w / 2, fy = c.y + c.h / 2
  const delay = CONVERGE_DELAY[c.key] ?? 0
  const u1 = easeInOut(clamp01((q - (0.455 + delay)) / 0.115))
  if (u1 > 0) {
    /* first everyone gathers into a tight block around the centre … */
    const mx = 0.47 * W + (fx - 0.47 * W) * 0.8
    const my = CY + (fy - CY) * 0.86
    const msc = 0.88
    tx = lerp(tx, mx, u1); ty = lerp(ty, my, u1); sc = lerp(sc, msc, u1); rot = lerp(rot, 0, clamp01(u1 * 1.6))
    /* … then the block snaps out to the final letter positions */
    const u2 = easeOutBack(clamp01((q - (0.575 + delay * 0.6)) / 0.105), 1.1)
    if (u2 > 0) {
      tx = lerp(mx, fx, u2); ty = lerp(my, fy, u2); sc = lerp(msc, 1, u2)
    }
  }
  return { x: tx, y: ty, r: rot, s: sc, o: clamp01(a * 1.6) }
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

const STAGE_CLUSTERS = CLUSTERS.map(c => ({ c, cx: c.x + c.w / 2, cy: c.y + c.h / 2 }))

export interface LandingProps {
  ch: Chapter
  /** true while the auto intro plays; false renders the resting landing */
  live?: boolean
}

/**
 * Landing chapter — the reference-style hero: red halftone collage letters
 * spelling PORTFOLIO around the die-cut sticker, hand lettering, a torn red
 * mountain and handwritten tags. It carries the auto-playing intro (delivered
 * dot → sweeping collage chain → letters → sticker → mountain). The intro is
 * updated imperatively through `apply()` so its frames never re-render React.
 */
const Landing = forwardRef<SceneHandle, LandingProps>(function Landing({ ch, live = false }, ref) {
  const rootRef = useRef<HTMLDivElement>(null)
  const innerRef = useRef<HTMLDivElement>(null)
  const mountainRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const lettersRef = useRef<SVGSVGElement>(null)
  const clusterRefs = useRef<(SVGGElement | null)[]>([])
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

        // collage letters (composited transforms on the cluster groups)
        c['clusters-live'] = '1'
        for (let i = 0; i < STAGE_CLUSTERS.length; i++) {
          const g = clusterRefs.current[i]
          if (!g) continue
          const pose = clusterPose(STAGE_CLUSTERS[i].c, q)
          if (!pose) {
            setStyle(c, `cl-o${i}`, g, 'opacity', '0')
            setStyle(c, `cl-v${i}`, g, 'visibility', 'hidden')
          } else {
            setStyle(c, `cl-o${i}`, g, 'opacity', pose.o.toFixed(3))
            setStyle(c, `cl-v${i}`, g, 'visibility', 'visible')
            setStyle(c, `cl-t${i}`, g, 'transform',
              `translate(${pose.x.toFixed(2)}px, ${pose.y.toFixed(2)}px) rotate(${pose.r.toFixed(2)}deg) scale(${pose.s.toFixed(4)})`)
          }
        }
      } else {
        /* ── resting landing (scroll-out only) ── */
        if (c['clusters-live'] !== '0') {
          c['clusters-live'] = '0'
          for (let i = 0; i < STAGE_CLUSTERS.length; i++) {
            const g = clusterRefs.current[i]
            if (!g) continue
            g.style.transform = ''
            g.style.opacity = ''
            g.style.visibility = ''
            delete c[`cl-t${i}`]; delete c[`cl-o${i}`]; delete c[`cl-v${i}`]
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

        {/* stage: collage letters + hand lettering + sticker */}
        <div ref={stageRef} className="land-stage">
          <svg ref={lettersRef} viewBox="0 0 1720 994" className="land-letters" aria-hidden>
            {STAGE_CLUSTERS.map(({ c, cx, cy }, i) => (
              <g key={c.key} ref={el => { clusterRefs.current[i] = el }} className="land-cluster"
                transform={`translate(${cx} ${cy})`} opacity={1}>
                <ClusterArt c={c} idBase="land" />
              </g>
            ))}
          </svg>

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
