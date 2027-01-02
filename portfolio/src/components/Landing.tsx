import { Fragment, useMemo } from 'react'
import { mascot, type Chapter } from '../data/portfolioData'
import { LANDING_RIDGE } from '../data/landingRidge'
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

function clusterPose(c: ClusterDef, q: number): { t: string; o: number } | null {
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
  return { t: `translate(${tx.toFixed(1)} ${ty.toFixed(1)}) rotate(${rot.toFixed(2)}) scale(${sc.toFixed(3)})`, o: clamp01(a * 1.6) }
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
  /** intro progress, 0 → 1 (1 = settled landing) */
  q?: number
  wordOpacity?: number
  mascotOpacity?: number
  tagsOpacity?: number
  enter?: number
  leave?: number
}

/**
 * Landing chapter — the reference-style hero: red halftone collage letters
 * spelling PORTFOLIO around the die-cut sticker, hand lettering, a torn red
 * mountain and handwritten tags. It also carries its own auto-playing intro
 * (delivered dot → sweeping collage chain → letters → sticker → mountain),
 * so the intro's last frame is exactly the chapter's resting state.
 */
export default function Landing({ ch, q = 1, wordOpacity = 1, mascotOpacity = 1, tagsOpacity = 1, enter = 1, leave = 0 }: LandingProps) {
  const live = q < 1

  const stageT = `translate(-50%, -50%) translateY(${((1 - enter) * 44 - leave * 34).toFixed(1)}px) scale(${(0.94 + 0.06 * enter - 0.03 * leave).toFixed(3)})`

  /* intro dials */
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

  const clusters = useMemo(() => CLUSTERS.map(c => ({ c, cx: c.x + c.w / 2, cy: c.y + c.h / 2 })), [])

  return (
    <div className={`landing absolute inset-0 overflow-hidden paper-surface ${live ? 'is-live' : ''}`} data-landing={live ? 'intro' : 'ready'}>
      {/* torn red mountain, rising from the bottom */}
      <div className="land-mountain" aria-hidden style={live ? { transform: `translateY(${mY.toFixed(2)}%) scaleX(${mSx.toFixed(4)})` } : undefined}>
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
      <div className="land-stage" style={{ transform: stageT }}>
        <svg viewBox="0 0 1720 994" className="land-letters" aria-hidden style={{ opacity: wordOpacity }}>
          {clusters.map(({ c, cx, cy }) => {
            if (!live) {
              return (
                <g key={c.key} transform={`translate(${cx} ${cy})`}>
                  <ClusterArt c={c} idBase="land" />
                </g>
              )
            }
            const p = clusterPose(c, q)
            if (!p) return null
            return (
              <g key={c.key} transform={p.t} opacity={p.o}>
                <ClusterArt c={c} idBase="land" />
              </g>
            )
          })}
        </svg>

        <span className="land-craft" aria-hidden
          style={{ opacity: craftIn * wordOpacity, transform: `rotate(-4deg) translateY(${((1 - craftIn) * 9).toFixed(1)}px)` }}>
          {ch.script}
        </span>

        <div className="land-mshadow" aria-hidden style={{ opacity: shadowOp }} />

        <div className="land-mascot"
          style={{
            opacity: mIn * mascotOpacity,
            transform: `translateX(-50%) scale(${(live ? mScale : 1).toFixed(4)})`,
          }}>
          <img src={mascot.src} alt="" draggable={false} decoding="async" className="land-mascot-img"
            style={live ? { filter: `grayscale(${(mGray * 100).toFixed(1)}%) contrast(${(1 + 0.07 * mGray).toFixed(3)}) brightness(${(1 - 0.03 * mGray).toFixed(3)})` } : undefined} />
        </div>

        {live && dot.o > 0.01 && (
          <span className="intro-dot land-dot" data-intro-dot aria-hidden
            style={{ left: `${dot.x.toFixed(2)}%`, top: `${dot.y.toFixed(2)}%`, opacity: dot.o, transform: `translate(-50%, -50%) scale(${dot.s.toFixed(3)})` }} />
        )}
      </div>

      {/* curled paper corners */}
      <CornerCurl side="l" style={live ? { opacity: curlIn } : undefined} />
      <CornerCurl side="r" style={live ? { opacity: curlIn } : undefined} />

      {/* handwritten tags at the very bottom */}
      <ul className="land-tags" style={{ color: '#f6f1e7', textShadow: '0 1px 3px rgba(90,10,0,.5)' }}>
        <li aria-hidden className="text-[.62em]" style={{ opacity: introEdge * 0.9 * tagsOpacity }}>✦</li>
        {ch.tags.map((t, k) => {
          const o = (live ? introTag(k) : 1) * tagsOpacity
          return (
            <Fragment key={t}>
              {k > 0 && <li aria-hidden className="mx-0.5 h-[1.05em] w-px bg-current sm:mx-1.5" style={{ opacity: (live ? introTag(k) : 1) * 0.55 * tagsOpacity }} />}
              <li className="whitespace-nowrap" style={{ opacity: o, transform: `translateY(${((1 - (live ? introTag(k) : 1)) * 10).toFixed(1)}px)` }}>{t}</li>
            </Fragment>
          )
        })}
        <li aria-hidden className="text-[.62em]" style={{ opacity: introEdge * 0.9 * tagsOpacity }}>✦</li>
      </ul>
    </div>
  )
}
