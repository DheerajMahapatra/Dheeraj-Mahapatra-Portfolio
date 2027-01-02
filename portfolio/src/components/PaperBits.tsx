import { forwardRef, useMemo, type CSSProperties } from 'react'
import { ridge, ridgePoints } from '../lib/torn'

/* ── permanent torn-paper "mountain" at the bottom ──────────── */
export function Mound({ seed, red }: { seed: number; red: boolean }) {
  const pts = useMemo(() => ridge(seed), [seed])
  const line = pts.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(' ')
  const id = `ridge-${seed}`
  return (
    <svg className="pointer-events-none absolute inset-x-0 bottom-0 h-[42vh] w-full" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden>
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
export const CornerCurl = forwardRef<SVGSVGElement, { side: 'l' | 'r'; style?: CSSProperties }>(function CornerCurl({ side, style }, ref) {
  return (
  <svg ref={ref} viewBox="0 0 110 86" aria-hidden style={style}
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
})
