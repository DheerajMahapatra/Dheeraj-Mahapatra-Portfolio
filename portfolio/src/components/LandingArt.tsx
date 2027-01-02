import { memo, useMemo, type ReactNode } from 'react'

/**
 * Hand-cut collage lettering for the landing chapter.
 *
 * "PORTFOLIO" is drawn as eight organic red-paper clusters (P · O · R on the
 * left of the sticker, F · O · L · I · O on the right) built from torn blobs,
 * cream cut-out beans with a red rim, halftone dots and stripes — every shape
 * is deterministic (seeded), so the collage is identical on every render.
 */
export const RED = '#E8341C'
export const PAPER = '#F3EEE4'

export interface ClusterDef { key: string; x: number; y: number; w: number; h: number }

/* boxes measured from the reference landing frame, in 1720 × 994 stage px */
export const CLUSTERS: ClusterDef[] = [
  { key: 'P', x: 396, y: 284, w: 197, h: 172 },
  { key: 'O1', x: 385, y: 460, w: 213, h: 171 },
  { key: 'R', x: 607, y: 253, w: 149, h: 342 },
  { key: 'F', x: 969, y: 277, w: 172, h: 172 },
  { key: 'O2', x: 1148, y: 285, w: 186, h: 168 },
  { key: 'L', x: 969, y: 461, w: 71, h: 170 },
  { key: 'I', x: 1066, y: 460, w: 74, h: 172 },
  { key: 'O3', x: 1161, y: 446, w: 170, h: 179 },
]

export const CLUSTER_BY_KEY: Record<string, ClusterDef> = Object.fromEntries(CLUSTERS.map(c => [c.key, c]))

type Pt = [number, number]

function rng(seed: number) {
  let s = seed | 0
  return () => {
    s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

interface Blob {
  x: number; y: number; rx: number; ry: number
  rot?: number; wob?: number; n?: number; p?: number
  /** radial harmonics: [amplitude, frequency, phase] */
  lobes?: [number, number, number][]
  /** > 0 turns the outline into a torn straight-edged chip */
  jag?: number
  seed?: number
}

/** Closed hand-cut blob: superellipse + organic lobes + seeded wobble. */
function blobPts(o: Blob): Pt[] {
  const r = rng(o.seed ?? 7)
  const n = o.n ?? (o.jag ? 30 : 22)
  const wob = o.wob ?? 0.1
  const e = 1 / (o.p ?? 2.3)
  const rot = ((o.rot ?? 0) * Math.PI) / 180
  const cr = Math.cos(rot), sr = Math.sin(rot)
  const pts: Pt[] = []
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2
    const c = Math.cos(a), s = Math.sin(a)
    let sx = Math.sign(c) * Math.pow(Math.abs(c), e)
    let sy = Math.sign(s) * Math.pow(Math.abs(s), e)
    if (o.lobes) {
      for (const [amp, freq, ph] of o.lobes) {
        const m = 1 + amp * Math.cos(freq * a + ph)
        sx *= m; sy *= m
      }
    }
    let k = 1 + (r() - 0.5) * 2 * wob
    if (o.jag) k *= 1 + (r() - 0.5) * 2 * o.jag
    const px = sx * o.rx * k, py = sy * o.ry * k
    pts.push([o.x + px * cr - py * sr, o.y + px * sr + py * cr])
  }
  return pts
}

/** Closed Catmull-Rom spline → cubic bezier path string. */
function closedPath(pts: Pt[]): string {
  const n = pts.length
  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n]
    const c1x = p1[0] + (p2[0] - p0[0]) / 6, c1y = p1[1] + (p2[1] - p0[1]) / 6
    const c2x = p2[0] - (p3[0] - p1[0]) / 6, c2y = p2[1] - (p3[1] - p1[1]) / 6
    d += ` C${c1x.toFixed(1)} ${c1y.toFixed(1)} ${c2x.toFixed(1)} ${c2y.toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`
  }
  return d + 'Z'
}

/** Torn chip outline: straight segments between the ragged points. */
function tornPath(pts: Pt[]): string {
  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`
  for (let i = 1; i < pts.length; i++) d += ` L${pts[i][0].toFixed(1)} ${pts[i][1].toFixed(1)}`
  return d + 'Z'
}

const d = (b: Blob) => {
  const pts = blobPts(b)
  return b.jag ? tornPath(pts) : closedPath(pts)
}

type Op =
  | (Blob & { k: 'fill' | 'hole' })
  | (Blob & { k: 'line' | 'outline'; sw: number })
  | { k: 'dots'; at: Blob; gap: number; r: number; seed?: number; jit?: number }
  | { k: 'vs' | 'hs'; at: Blob; bar: number; gap: number; seed?: number; ragged?: number }
  | { k: 'specks'; box: [number, number, number, number]; n: number; rmin: number; rmax: number; seed?: number }

/* ── the eight clusters ─────────────────────────────────────── */
const RECIPES: Record<string, Op[]> = {
  /* P — cloud cut-outs laid over torn red masses (197 × 172) */
  P: [
    { k: 'vs', at: { x: 17, y: 78, rx: 15, ry: 27, p: 3, wob: 0.06, seed: 101 }, bar: 3.1, gap: 5.4, ragged: 11, seed: 111 },
    { k: 'dots', at: { x: 20, y: 68, rx: 15, ry: 9, p: 3, seed: 102 }, gap: 7, r: 1.9, seed: 112 },
    { k: 'fill', x: 44, y: 30, rx: 40, ry: 24, p: 2.5, wob: 0.08, seed: 103 },
    { k: 'fill', x: 24, y: 55, rx: 20, ry: 9, rot: -8, p: 2.6, jag: 0.16, n: 24, seed: 104 },
    { k: 'fill', x: 152, y: 26, rx: 38, ry: 14, rot: 13, p: 2.3, wob: 0.1, seed: 105 },
    { k: 'fill', x: 176, y: 76, rx: 15, ry: 28, p: 2.4, wob: 0.12, seed: 106 },
    { k: 'fill', x: 160, y: 98, rx: 18, ry: 15, p: 2.5, wob: 0.12, seed: 107 },
    { k: 'dots', at: { x: 44, y: 124, rx: 34, ry: 8, p: 2.6, seed: 108 }, gap: 7.2, r: 1.9, seed: 118 },
    { k: 'fill', x: 48, y: 148, rx: 42, ry: 20, rot: -3, p: 2.7, jag: 0.13, wob: 0.04, n: 34, seed: 109 },
    { k: 'fill', x: 62, y: 138, rx: 26, ry: 12, rot: 4, p: 2.5, jag: 0.14, n: 24, seed: 119 },
    { k: 'specks', box: [4, 96, 36, 140], n: 4, rmin: 2.4, rmax: 4.6, seed: 110 },
    /* cream cloud cut-outs with a red rim, laid on top */
    { k: 'line', x: 134, y: 43, rx: 45, ry: 24, rot: 15, lobes: [[0.16, 2, 0.4], [0.08, 3, 1.2]], wob: 0.06, sw: 5.4, seed: 120 },
    { k: 'line', x: 101, y: 96, rx: 62, ry: 22, rot: -8, lobes: [[0.15, 2, 1.1], [0.07, 4, 0.3]], wob: 0.06, sw: 5.4, seed: 121 },
    { k: 'line', x: 30, y: 112, rx: 24, ry: 14, rot: -22, wob: 0.1, sw: 5.2, seed: 122 },
  ],

  /* O (left) — capsule outlines over a torn band + rounded square (213 × 171) */
  O1: [
    { k: 'line', x: 104, y: 25, rx: 54, ry: 17, rot: -10, lobes: [[0.08, 2, 0.6]], wob: 0.06, sw: 5.4, seed: 201 },
    { k: 'line', x: 181, y: 25, rx: 28, ry: 15, rot: 13, wob: 0.08, sw: 5.4, seed: 202 },
    { k: 'dots', at: { x: 95, y: 54, rx: 46, ry: 11, p: 2.8, seed: 203 }, gap: 7, r: 1.9, seed: 213 },
    { k: 'hs', at: { x: 20, y: 67, rx: 15, ry: 13, p: 3, seed: 204 }, bar: 3, gap: 5.4, ragged: 5, seed: 214 },
    { k: 'fill', x: 78, y: 79, rx: 70, ry: 9.5, rot: -1.5, p: 2.6, jag: 0.16, n: 46, seed: 205 },
    { k: 'fill', x: 118, y: 87, rx: 40, ry: 9, rot: 3, p: 2.5, jag: 0.16, n: 32, seed: 206 },
    { k: 'dots', at: { x: 75, y: 70, rx: 28, ry: 6, p: 2.6, seed: 207 }, gap: 7, r: 1.8, seed: 217 },
    { k: 'line', x: 184, y: 76, rx: 27, ry: 17, rot: 7, lobes: [[0.08, 2, 0.2]], wob: 0.08, sw: 5.4, seed: 208 },
    { k: 'fill', x: 39, y: 132, rx: 13, ry: 30, rot: 2, p: 3, jag: 0.11, n: 26, seed: 209 },
    { k: 'line', x: 91, y: 131, rx: 53, ry: 31, p: 3.3, lobes: [[0.05, 2, 0.4]], wob: 0.06, sw: 5.6, seed: 210 },
    { k: 'fill', x: 38, y: 152, rx: 12, ry: 14, p: 2.8, jag: 0.16, n: 18, seed: 211 },
    { k: 'specks', box: [16, 44, 196, 166], n: 4, rmin: 2.2, rmax: 4, seed: 212 },
  ],

  /* R — tall vertical collage: bean + stripes + halftone + fragmented leg (149 × 342) */
  R: [
    { k: 'dots', at: { x: 122, y: 84, rx: 15, ry: 58, p: 3.2, wob: 0.05, seed: 301 }, gap: 7, r: 1.9, seed: 311 },
    { k: 'vs', at: { x: 92, y: 26, rx: 30, ry: 22, p: 3, seed: 302 }, bar: 3, gap: 5.2, ragged: 12, seed: 312 },
    { k: 'fill', x: 108, y: 80, rx: 27, ry: 42, p: 2.6, jag: 0.14, lobes: [[0.12, 2, 0.6]], n: 44, seed: 303 },
    { k: 'vs', at: { x: 57, y: 92, rx: 11, ry: 46, p: 3.4, wob: 0.05, seed: 304 }, bar: 3, gap: 5.2, ragged: 9, seed: 314 },
    { k: 'fill', x: 105, y: 190, rx: 25, ry: 76, p: 2.5, wob: 0.1, lobes: [[0.2, 1, 1.3], [0.06, 3, 0.4]], seed: 305 },
    { k: 'fill', x: 112, y: 150, rx: 20, ry: 26, rot: 10, p: 2.5, jag: 0.16, n: 28, seed: 306 },
    { k: 'fill', x: 58, y: 168, rx: 16, ry: 20, rot: 12, p: 2.6, jag: 0.24, n: 20, seed: 307 },
    { k: 'fill', x: 72, y: 208, rx: 13, ry: 24, rot: -8, p: 2.6, jag: 0.24, n: 20, seed: 308 },
    { k: 'fill', x: 46, y: 232, rx: 12, ry: 15, rot: 20, p: 2.6, jag: 0.24, n: 16, seed: 309 },
    { k: 'vs', at: { x: 21, y: 212, rx: 13, ry: 27, p: 3, seed: 310 }, bar: 2.8, gap: 5, ragged: 9, seed: 320 },
    { k: 'fill', x: 36, y: 258, rx: 12, ry: 15, rot: -14, p: 2.6, jag: 0.26, n: 14, seed: 321 },
    { k: 'line', x: 102, y: 258, rx: 21, ry: 46, rot: -4, lobes: [[0.18, 1, 0.8], [0.06, 2, 0.2]], wob: 0.07, sw: 5.6, seed: 322 },
    { k: 'fill', x: 96, y: 318, rx: 24, ry: 15, rot: -4, p: 2.6, jag: 0.13, n: 24, seed: 323 },
    { k: 'dots', at: { x: 60, y: 314, rx: 11, ry: 15, p: 3, seed: 324 }, gap: 6.8, r: 1.8, seed: 334 },
    { k: 'dots', at: { x: 68, y: 76, rx: 11, ry: 15, p: 3, seed: 325 }, gap: 6.8, r: 1.8, seed: 335 },
    { k: 'specks', box: [10, 20, 140, 330], n: 9, rmin: 2, rmax: 4.2, seed: 326 },
    { k: 'line', x: 34, y: 90, rx: 20, ry: 84, rot: 5, p: 2.2, lobes: [[0.2, 1, 0.9], [0.08, 3, 0.4]], wob: 0.06, sw: 5.8, seed: 327 },
  ],

  /* F — outlined lobe + solid blob over striped stem (172 × 172) */
  F: [
    { k: 'line', x: 46, y: 28, rx: 45, ry: 21, rot: -5, lobes: [[0.12, 2, 0.4]], wob: 0.07, sw: 5.4, seed: 501 },
    { k: 'fill', x: 131, y: 41, rx: 36, ry: 31, p: 2.2, lobes: [[0.12, 1, 0.6], [0.06, 3, 0.2]], wob: 0.07, seed: 502 },
    { k: 'fill', x: 16, y: 58, rx: 12, ry: 20, p: 2.6, jag: 0.24, n: 20, seed: 503 },
    { k: 'hs', at: { x: 48, y: 76, rx: 30, ry: 27, p: 2.6, seed: 504 }, bar: 2.7, gap: 6.2, ragged: 14, seed: 511 },
    { k: 'dots', at: { x: 84, y: 74, rx: 10, ry: 16, p: 2.8, seed: 505 }, gap: 7, r: 1.9, seed: 512 },
    { k: 'vs', at: { x: 44, y: 134, rx: 26, ry: 32, p: 2.6, seed: 506 }, bar: 2.7, gap: 6.2, ragged: 14, seed: 513 },
    { k: 'fill', x: 19, y: 156, rx: 12, ry: 14, p: 2.6, jag: 0.22, n: 18, seed: 507 },
    { k: 'fill', x: 80, y: 160, rx: 11, ry: 9, rot: 24, p: 2.6, jag: 0.24, n: 14, seed: 508 },
    { k: 'specks', box: [6, 8, 166, 166], n: 5, rmin: 2, rmax: 4.4, seed: 509 },
  ],

  /* O (top right) — pinwheel wreath of thick outlined lobes (186 × 168) */
  O2: [
    { k: 'vs', at: { x: 100, y: 22, rx: 20, ry: 13, p: 3, seed: 601 }, bar: 3, gap: 5, ragged: 6, seed: 611 },
    { k: 'dots', at: { x: 76, y: 29, rx: 11, ry: 9, p: 2.8, seed: 602 }, gap: 6.8, r: 1.8, seed: 612 },
    { k: 'fill', x: 146, y: 64, rx: 12, ry: 8, rot: 32, p: 2.5, jag: 0.22, n: 14, seed: 603 },
    { k: 'fill', x: 64, y: 64, rx: 9, ry: 7, rot: -20, p: 2.5, jag: 0.2, n: 12, seed: 604 },
    { k: 'fill', x: 108, y: 128, rx: 12, ry: 7, rot: -22, p: 2.5, jag: 0.22, n: 14, seed: 605 },
    { k: 'fill', x: 46, y: 120, rx: 8, ry: 10, p: 2.5, jag: 0.2, n: 12, seed: 606 },
    { k: 'dots', at: { x: 146, y: 100, rx: 9, ry: 16, p: 2.8, seed: 607 }, gap: 6.8, r: 1.8, seed: 613 },
    /* pinwheel lobes */
    { k: 'line', x: 52, y: 34, rx: 42, ry: 19, rot: -22, lobes: [[0.24, 2, 0.5]], wob: 0.07, sw: 4.8, seed: 620 },
    { k: 'line', x: 136, y: 32, rx: 36, ry: 18, rot: 16, lobes: [[0.18, 2, 0.9]], wob: 0.07, sw: 4.8, seed: 621 },
    { k: 'line', x: 156, y: 88, rx: 21, ry: 36, lobes: [[0.16, 2, 0.2]], wob: 0.07, sw: 4.8, seed: 622 },
    { k: 'line', x: 132, y: 142, rx: 38, ry: 20, rot: 20, lobes: [[0.2, 2, 0.4]], wob: 0.07, sw: 4.8, seed: 623 },
    { k: 'line', x: 62, y: 144, rx: 38, ry: 19, rot: -16, lobes: [[0.2, 2, 1.1]], wob: 0.07, sw: 4.8, seed: 624 },
    { k: 'line', x: 30, y: 88, rx: 18, ry: 32, lobes: [[0.18, 2, 0.7]], wob: 0.07, sw: 4.8, seed: 625 },
    /* inner curls */
    { k: 'line', x: 96, y: 80, rx: 28, ry: 11, rot: -28, wob: 0.08, sw: 4.6, seed: 626 },
    { k: 'line', x: 100, y: 110, rx: 24, ry: 11, rot: 34, wob: 0.08, sw: 4.6, seed: 627 },
    { k: 'line', x: 94, y: 94, rx: 15, ry: 14, wob: 0.09, sw: 4.6, seed: 628 },
  ],

  /* L — dense textured column (71 × 170) */
  L: [
    { k: 'fill', x: 30, y: 18, rx: 25, ry: 14, p: 2.6, jag: 0.15, n: 24, seed: 701 },
    { k: 'fill', x: 40, y: 30, rx: 18, ry: 11, p: 2.5, jag: 0.16, n: 18, seed: 702 },
    { k: 'vs', at: { x: 27, y: 45, rx: 20, ry: 19, p: 2.8, seed: 703 }, bar: 2.8, gap: 4.8, ragged: 9, seed: 713 },
    { k: 'fill', x: 28, y: 74, rx: 22, ry: 22, p: 2.6, lobes: [[0.2, 2, 0.4]], jag: 0.16, n: 26, seed: 704 },
    { k: 'dots', at: { x: 28, y: 100, rx: 22, ry: 13, p: 2.8, seed: 705 }, gap: 6.6, r: 1.75, seed: 715 },
    { k: 'dots', at: { x: 48, y: 68, rx: 8, ry: 18, p: 3, seed: 706 }, gap: 6.6, r: 1.75, seed: 716 },
    { k: 'fill', x: 20, y: 124, rx: 16, ry: 12, p: 2.6, jag: 0.24, n: 16, seed: 707 },
    { k: 'fill', x: 42, y: 134, rx: 14, ry: 10, rot: 30, p: 2.6, jag: 0.24, n: 16, seed: 708 },
    { k: 'dots', at: { x: 30, y: 148, rx: 24, ry: 10, p: 2.8, seed: 709 }, gap: 6.6, r: 1.75, seed: 719 },
    { k: 'fill', x: 36, y: 161, rx: 22, ry: 6, p: 2.8, jag: 0.2, n: 22, seed: 710 },
    { k: 'specks', box: [8, 6, 62, 160], n: 5, rmin: 2, rmax: 3.8, seed: 711 },
  ],

  /* I — outlined S-bean over striped & halftone blocks (74 × 172) */
  I: [
    { k: 'vs', at: { x: 22, y: 20, rx: 14, ry: 14, p: 2.8, seed: 801 }, bar: 2.9, gap: 5, ragged: 6, seed: 811 },
    { k: 'dots', at: { x: 52, y: 20, rx: 14, ry: 12, p: 2.8, seed: 802 }, gap: 6.8, r: 1.8, seed: 812 },
    { k: 'fill', x: 44, y: 12, rx: 12, ry: 7, rot: -16, p: 2.6, jag: 0.2, n: 14, seed: 803 },
    { k: 'vs', at: { x: 19, y: 72, rx: 10, ry: 28, p: 3.2, seed: 804 }, bar: 2.7, gap: 5.4, ragged: 8, seed: 814 },
    { k: 'dots', at: { x: 27, y: 113, rx: 13, ry: 12, p: 2.8, seed: 805 }, gap: 6.8, r: 1.75, seed: 815 },
    { k: 'fill', x: 42, y: 120, rx: 24, ry: 10, p: 2.6, jag: 0.18, n: 28, seed: 806 },
    { k: 'fill', x: 28, y: 130, rx: 13, ry: 8, p: 2.6, jag: 0.22, n: 16, seed: 807 },
    { k: 'line', x: 46, y: 40, rx: 20, ry: 30, rot: 8, lobes: [[0.2, 1, 1.5], [0.06, 2, 0.4]], wob: 0.06, sw: 5, seed: 820 },
    { k: 'line', x: 48, y: 76, rx: 20, ry: 22, rot: -10, lobes: [[0.16, 1, 2.4]], wob: 0.07, sw: 5, seed: 821 },
    { k: 'line', x: 50, y: 148, rx: 18, ry: 14, rot: 20, wob: 0.08, sw: 5, seed: 822 },
    { k: 'specks', box: [6, 6, 68, 166], n: 4, rmin: 1.8, rmax: 3.6, seed: 808 },
  ],

  /* O (bottom right) — dense wreath: arcs, solid islands, halftone (170 × 179) */
  O3: [
    { k: 'dots', at: { x: 74, y: 14, rx: 14, ry: 9, p: 2.8, seed: 901 }, gap: 6.8, r: 1.8, seed: 911 },
    { k: 'vs', at: { x: 98, y: 18, rx: 12, ry: 11, p: 2.8, seed: 902 }, bar: 2.9, gap: 5, ragged: 5, seed: 912 },
    { k: 'fill', x: 138, y: 26, rx: 16, ry: 15, p: 2.5, jag: 0.2, n: 20, seed: 903 },
    { k: 'dots', at: { x: 118, y: 20, rx: 16, ry: 13, p: 2.8, seed: 904 }, gap: 6.8, r: 1.8, seed: 914 },
    { k: 'fill', x: 128, y: 76, rx: 24, ry: 32, p: 2.4, lobes: [[0.18, 2, 0.5]], wob: 0.08, seed: 905 },
    { k: 'fill', x: 142, y: 96, rx: 13, ry: 16, p: 2.5, jag: 0.2, n: 18, seed: 906 },
    { k: 'dots', at: { x: 153, y: 76, rx: 11, ry: 30, p: 3, seed: 907 }, gap: 6.8, r: 1.8, seed: 917 },
    { k: 'line', x: 124, y: 128, rx: 24, ry: 19, rot: -8, lobes: [[0.1, 2, 0.3]], wob: 0.07, sw: 5.4, seed: 908 },
    { k: 'fill', x: 82, y: 152, rx: 18, ry: 12, p: 2.6, jag: 0.22, n: 20, seed: 909 },
    { k: 'dots', at: { x: 64, y: 152, rx: 10, ry: 9, p: 2.8, seed: 910 }, gap: 6.6, r: 1.75, seed: 920 },
    { k: 'fill', x: 44, y: 100, rx: 16, ry: 12, rot: 25, p: 2.6, jag: 0.24, n: 18, seed: 921 },
    { k: 'fill', x: 70, y: 102, rx: 13, ry: 16, p: 2.6, jag: 0.22, n: 18, seed: 931 },
    { k: 'fill', x: 32, y: 128, rx: 14, ry: 12, p: 2.6, jag: 0.24, n: 16, seed: 922 },
    { k: 'fill', x: 54, y: 132, rx: 12, ry: 10, rot: -20, p: 2.6, jag: 0.24, n: 14, seed: 923 },
    { k: 'dots', at: { x: 56, y: 112, rx: 14, ry: 6, p: 2.8, seed: 924 }, gap: 6.6, r: 1.75, seed: 925 },
    { k: 'vs', at: { x: 70, y: 62, rx: 9, ry: 26, p: 3.2, seed: 926 }, bar: 2.8, gap: 4.8, ragged: 8, seed: 927 },
    { k: 'specks', box: [16, 24, 152, 164], n: 9, rmin: 2.2, rmax: 5, seed: 928 },
    { k: 'hole', x: 88, y: 88, rx: 17, ry: 25, rot: 8, p: 2.2, wob: 0.12, seed: 929 },
    { k: 'line', x: 28, y: 48, rx: 18, ry: 34, rot: -15, lobes: [[0.22, 1, 0.8], [0.06, 2, 0.3]], wob: 0.07, sw: 5.4, seed: 930 },
  ],
}

function renderOps(ops: Op[], idBase: string): ReactNode[] {
  const out: ReactNode[] = []
  ops.forEach((op, i) => {
    switch (op.k) {
      case 'fill':
        out.push(<path key={i} d={d(op)} fill={RED} />)
        break
      case 'hole':
        out.push(<path key={i} d={d(op)} fill={PAPER} />)
        break
      case 'line':
        out.push(<path key={i} d={d(op)} fill={PAPER} stroke={RED} strokeWidth={op.sw} strokeLinejoin="round" />)
        break
      case 'outline':
        out.push(<path key={i} d={d(op)} fill="none" stroke={RED} strokeWidth={op.sw} strokeLinejoin="round" />)
        break
      case 'dots': {
        const b = op.at
        const r = rng(op.seed ?? 5)
        const jit = op.jit ?? 0.18
        const x0 = b.x - b.rx * 1.45, x1 = b.x + b.rx * 1.45
        const y0 = b.y - b.ry * 1.45, y1 = b.y + b.ry * 1.45
        const cid = `${idBase}-d${i}`
        const cs: ReactNode[] = []
        let k = 0
        for (let y = y0; y <= y1; y += op.gap) {
          for (let x = x0; x <= x1; x += op.gap) {
            const px = x + op.gap * 0.5 + (r() - 0.5) * 2 * jit * op.gap
            const py = y + (r() - 0.5) * 2 * jit * op.gap
            const rr = op.r * (0.72 + r() * 0.5)
            cs.push(<circle key={k++} cx={px.toFixed(1)} cy={py.toFixed(1)} r={rr.toFixed(2)} fill={RED} />)
          }
        }
        out.push(
          <g key={i}>
            <clipPath id={cid}><path d={d(b)} /></clipPath>
            <g clipPath={`url(#${cid})`}>{cs}</g>
          </g>,
        )
        break
      }
      case 'vs':
      case 'hs': {
        const b = op.at
        const r = rng(op.seed ?? 9)
        const jag = op.ragged ?? 6
        const x0 = b.x - b.rx * 1.35, x1 = b.x + b.rx * 1.35
        const y0 = b.y - b.ry * 1.35, y1 = b.y + b.ry * 1.35
        const cid = `${idBase}-s${i}`
        const bars: ReactNode[] = []
        let k = 0
        if (op.k === 'vs') {
          for (let x = x0; x < x1; x += op.gap * (0.86 + r() * 0.28)) {
            const w = op.bar * (0.78 + r() * 0.44)
            const t = y0 + r() * jag
            const bt = y1 - r() * jag
            bars.push(<rect key={k++} x={x.toFixed(1)} y={t.toFixed(1)} width={w.toFixed(2)} height={Math.max(0, bt - t).toFixed(1)} fill={RED} />)
          }
        } else {
          for (let y = y0; y < y1; y += op.gap * (0.86 + r() * 0.28)) {
            const h = op.bar * (0.78 + r() * 0.44)
            const l = x0 + r() * jag
            const rt = x1 - r() * jag
            bars.push(<rect key={k++} x={l.toFixed(1)} y={y.toFixed(1)} width={Math.max(0, rt - l).toFixed(1)} height={h.toFixed(2)} fill={RED} />)
          }
        }
        out.push(
          <g key={i}>
            <clipPath id={cid}><path d={d(b)} /></clipPath>
            <g clipPath={`url(#${cid})`}>{bars}</g>
          </g>,
        )
        break
      }
      case 'specks': {
        const r = rng(op.seed ?? 3)
        const [x0, y0, x1, y1] = op.box
        const bits: ReactNode[] = []
        for (let k = 0; k < op.n; k++) {
          const cx = x0 + r() * (x1 - x0), cy = y0 + r() * (y1 - y0)
          const rr = op.rmin + r() * (op.rmax - op.rmin)
          bits.push(
            <path key={k} d={d({ x: cx, y: cy, rx: rr * (0.8 + r() * 0.6), ry: rr * (0.6 + r() * 0.6), rot: r() * 180, wob: 0.28, p: 2.4, n: 9, seed: (op.seed ?? 0) * 31 + k })} fill={RED} />,
          )
        }
        out.push(<g key={i}>{bits}</g>)
        break
      }
    }
  })
  return out
}

/** One cluster's artwork, drawn in its own local pixel box (0..w, 0..h). */
export const ClusterArt = memo(function ClusterArt({ c, idBase }: { c: ClusterDef; idBase: string }) {
  const node = useMemo(() => renderOps(RECIPES[c.key] ?? [], `${idBase}-${c.key}`), [c.key, idBase])
  return <g transform={`translate(${-c.w / 2} ${-c.h / 2})`}>{node}</g>
})
