// Deterministic procedural helpers for torn-paper edges and ridgelines.
function rng(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Jagged horizontal tear: x in 0..100, jitter in -amp..amp. */
export function jag(seed: number, n = 56, amp = 2): [number, number][] {
  const r = rng(seed)
  return Array.from({ length: n + 1 }, (_, i) => {
    const edge = i === 0 || i === n ? 0.35 : 1
    const coarse = Math.sin(i * 0.45 + seed) * 0.35
    return [(i / n) * 100, (r() - 0.5 + coarse) * 2 * amp * edge]
  })
}

/** Mountain ridgeline for a 100 x 40 viewBox (y grows downwards, 40 = floor). */
export function ridge(seed: number, n = 84): [number, number][] {
  const r = rng(seed)
  const peakX = 44 + ((seed * 7) % 13)
  return Array.from({ length: n + 1 }, (_, i) => {
    const x = (i / n) * 100
    const peak = 10.5 * Math.exp(-Math.pow((x - peakX) / 17, 2))
    const shoulder = 3.4 * Math.exp(-Math.pow((x - (peakX + 30)) / 11, 2))
    const hill = 2.6 * Math.exp(-Math.pow((x - (peakX - 36)) / 12, 2))
    const waves = 1.15 * Math.sin(x / 4.4 + seed) + 0.55 * Math.sin(x / 1.7 + seed * 2)
    const tear = (r() - 0.5) * 2.4 * (i === 0 || i === n ? 0.3 : 1)
    return [x, 21.5 - peak - shoulder - hill + waves + tear]
  })
}

/** Polygon points string from a ridgeline, closed along the bottom of a 100x40 box. */
export function ridgePoints(pts: [number, number][], closeH = 40): string {
  return `0,${closeH} ` + pts.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(' ') + ` 100,${closeH}`
}

/** Points for a full-screen sheet in a 0..100 x 0..100 box whose top edge sits at y0 + jitter. */
export function tearPoints(seed: number, y0: number, amp = 1.8, n = 56): string {
  return jag(seed, n, amp).map(([x, j]) => `${x.toFixed(2)},${(y0 + j).toFixed(2)}`).join(' ')
}

/** Points for the torn edge alone (unclosed), for drawing the white fibre rim. */
export function tearEdge(seed: number, y0: number, amp = 1.8, n = 56): string {
  return jag(seed, n, amp).map(([x, j]) => `${x.toFixed(2)},${(y0 + j).toFixed(2)}`).join(' ')
}
