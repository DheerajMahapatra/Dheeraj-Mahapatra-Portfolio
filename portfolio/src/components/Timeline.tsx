import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { milestones, profile } from '../data/portfolioData'
import { jag } from '../lib/torn'

const STEP = 620
const n = milestones.length
const bigYear = (m: (typeof milestones)[number]) => (m.date === 'Present' ? 'PRESENT' : (m.date.match(/\d{4}/)?.[0] ?? m.date.toUpperCase()))

function loopPath(cx: number, cy: number, s = 1) {
  return `M ${cx - 58} ${cy} C ${cx - 26} ${cy - 42 * s}, ${cx + 36} ${cy - 46 * s}, ${cx + 42} ${cy - 10 * s} ` +
    `C ${cx + 46} ${cy + 18 * s}, ${cx + 4} ${cy + 28 * s}, ${cx - 6} ${cy + 4 * s} ` +
    `C ${cx - 14} ${cy - 16 * s}, ${cx + 20} ${cy - 26 * s}, ${cx + 54} ${cy - 2 * s} C ${cx + 62} ${cy + 3 * s}, ${cx + 68} ${cy + 3 * s}, ${cx + 76} ${cy}`
}

export default function Timeline() {
  const ref = useRef<HTMLElement>(null)
  const navRef = useRef<HTMLElement>(null)
  const reduced = !!useReducedMotion()
  const [vp, setVp] = useState({ w: typeof window === 'undefined' ? 1440 : window.innerWidth, h: typeof window === 'undefined' ? 900 : window.innerHeight })
  useEffect(() => {
    const r = () => setVp({ w: window.innerWidth, h: window.innerHeight })
    window.addEventListener('resize', r)
    return () => window.removeEventListener('resize', r)
  }, [])
  const { w: vw, h: vh } = vp

  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const [active, setActive] = useState(0)
  useMotionValueEvent(scrollYProgress, 'change', v => setActive(Math.max(0, Math.min(n - 1, Math.round(v * (n - 1))))))

  const CARD_W = Math.min(330, vw - 32)
  const PAD = Math.max(vw, 640) + 120
  const W = PAD * 2 + (n - 1) * STEP
  const anchorX = vw / 2 - CARD_W / 2 + 18
  const lineY = Math.max(92 + 236, Math.min(vh - 84 - 236, vh * 0.54))
  const amp = Math.min(48, vh * 0.046)
  const nx = useCallback((i: number) => PAD + i * STEP, [PAD])
  const ny = useCallback((i: number) => lineY + Math.sin(i * 1.28 + 0.5) * amp, [lineY, amp])

  const x = useTransform(scrollYProgress, v => anchorX - PAD - v * (n - 1) * STEP)

  const path = useMemo(() => {
    let d = `M ${nx(0) - 520} ${ny(0)} C ${nx(0) - 330} ${ny(0)}, ${nx(0) - 160} ${ny(0)}, ${nx(0)} ${ny(0)}`
    for (let i = 1; i < n; i++) {
      const h = STEP * 0.48
      d += ` C ${nx(i - 1) + h} ${ny(i - 1)}, ${nx(i) - h} ${ny(i)}, ${nx(i)} ${ny(i)}`
    }
    d += ` C ${nx(n - 1) + 200} ${ny(n - 1)}, ${nx(n - 1) + 330} ${ny(n - 1) - 34}, ${W} ${ny(n - 1) - 60}`
    return d
  }, [nx, ny, W])

  const loops = useMemo(() => {
    // loop-de-loops between a few milestones, sitting right on the curve
    const pick: [number, number][] = [[1, 1], [3, -1], [5, 1], [7, -1]]
    return pick.filter(([i]) => i < n - 1).map(([i, s]) => ({ d: loopPath(nx(i) + STEP * 0.5, (ny(i) + ny(i + 1)) / 2, s), k: i }))
  }, [nx, ny])

  const goto = useCallback((i: number) => {
    const el = ref.current; if (!el) return
    const scrollable = el.offsetHeight - window.innerHeight
    /* document offset — el.offsetTop is relative to <main>, which is positioned */
    const top = el.getBoundingClientRect().top + window.scrollY
    window.scrollTo({ top: top + (i / (n - 1)) * scrollable, behavior: reduced ? 'auto' : 'smooth' })
  }, [reduced])

  // keep the active milestone pill centred in the bottom ruler (it scrolls sideways on narrower screens)
  useEffect(() => {
    const nav = navRef.current
    const btn = nav?.querySelectorAll<HTMLButtonElement>('button')[active]
    if (!nav || !btn) return
    const nr = nav.getBoundingClientRect()
    const br = btn.getBoundingClientRect()
    const delta = (br.left + br.width / 2) - (nr.left + nr.width / 2)
    if (Math.abs(delta) > 1) nav.scrollTo({ left: nav.scrollLeft + delta, behavior: reduced ? 'auto' : 'smooth' })
  }, [active, reduced])

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      const el = ref.current; if (!el || (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft')) return
      const r = el.getBoundingClientRect(); if (r.top > 10 || r.bottom < window.innerHeight - 10) return
      e.preventDefault()
      goto(Math.min(n - 1, Math.max(0, active + (e.key === 'ArrowRight' ? 1 : -1))))
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [active, goto])

  // torn paper strip that overlaps the end of the hero
  const tear = useMemo(() => jag(23, 64, 1.5), [])
  const tearEdge = tear.map(([px, j]) => `${(100 - px).toFixed(2)},${(30 + j * 9).toFixed(2)}`).join(' ')

  return (
    <section id="timeline" ref={ref} style={{ height: `calc(${(n - 1) * STEP}px + 100vh)` }}
      className="red-canvas on-red relative text-paper" aria-label="Timeline: The Journey So Far">
      {/* torn paper overlap from the hero */}
      <svg className="pointer-events-none absolute inset-x-0 -top-[3.2vw] z-20 h-[3.6vw] min-h-[26px] max-h-[52px] w-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
        <polygon points={`0,0 100,0 ${tearEdge}`} fill="#efe9de" />
        <polyline points={tearEdge} fill="none" stroke="#ffffff" strokeWidth={5} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
        <polyline points={tearEdge} fill="none" stroke="rgba(30,10,0,.25)" strokeWidth={12} vectorEffect="non-scaling-stroke" transform="translate(0 2.5)" opacity={0.5} />
      </svg>

      <div className="sticky top-0 h-screen overflow-hidden">
        {/* the persistent TopBar carries the handle, "THE JOURNEY SO FAR" title and nav */}

        {/* horizontal track */}
        <motion.div style={{ x, width: W }} className="absolute left-0 top-0 h-full will-change-transform">
          <svg width={W} height={vh} className="pointer-events-none absolute left-0 top-0" fill="none" aria-hidden>
            <path d={path} stroke="#f6f1e7" strokeOpacity={0.22} strokeWidth={4.5} strokeLinecap="round" transform="translate(2 3)" />
            <path d={path} stroke="#f6f1e7" strokeOpacity={0.55} strokeWidth={2.6} strokeLinecap="round" />
            {!reduced && (
              <motion.path d={path} fill="none" stroke="#fff8ea" strokeWidth={4.6} strokeLinecap="round"
                style={{ pathLength: scrollYProgress }} />
            )}
            {loops.map(l => (
              <g key={l.k}>
                <path d={l.d} stroke="#f6f1e7" strokeWidth={2.6} strokeLinecap="round" />
                <path d={l.d} stroke="#f6f1e7" strokeOpacity={0.2} strokeWidth={5} strokeLinecap="round" transform="translate(2 3)" />
              </g>
            ))}
            {milestones.map((m, i) => {
              const on = active === i
              return (
                <g key={m.id}>
                  {on && <circle cx={nx(i)} cy={ny(i)} r={21} fill="none" stroke="#f6f1e7" strokeOpacity={0.45} strokeWidth={1.8} strokeDasharray="3 5"
                    className={reduced ? undefined : 'tl-orbit'} />}
                  <circle cx={nx(i)} cy={ny(i)} r={on ? 15 : 10} fill="none" stroke="#f6f1e7" strokeOpacity={on ? 0.95 : 0.4} strokeWidth={1.8} />
                  <circle cx={nx(i)} cy={ny(i)} r={on ? 8.5 : 6} fill="#f6f1e7" />
                  {on && <circle cx={nx(i)} cy={ny(i)} r={3.2} fill="#141414" />}
                </g>
              )
            })}
          </svg>

          {milestones.map((m, i) => {
            const above = i % 2 === 0
            const on = active === i
            return (
              <div key={m.id}>
                <article aria-current={on ? 'step' : undefined}
                  className="absolute transition-[opacity,transform] duration-500 ease-out"
                  style={{
                    left: nx(i) - 18, width: CARD_W, opacity: on ? 1 : 0.6,
                    top: above ? undefined : ny(i) + 40,
                    bottom: above ? vh - ny(i) + 40 : undefined,
                    transform: `translateY(${on ? 0 : above ? 8 : -8}px) scale(${on ? 1 : 0.97})`, transformOrigin: above ? 'left bottom' : 'left top',
                  }}>
                  <div className="flex items-center gap-2.5">
                    <span className="rounded-full bg-ink px-2.5 py-1 font-mono text-[11px] font-semibold tracking-[.12em] text-paper shadow-[0_0_0_1px_rgba(246,241,231,.3)]">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span className="font-mono text-[11px] font-medium uppercase tracking-[.14em] text-paper">
                      {m.date === 'Present' ? 'NOW' : m.date} · {m.category}
                    </span>
                  </div>
                  <div className="ht ht-paper mt-2 text-[46px] leading-[.9] sm:text-[54px]">{bigYear(m)}</div>
                  <h3 className="mt-3 text-[20px] font-bold leading-snug tracking-[-.01em] text-paper">{m.title}</h3>
                  <p className="mt-2 text-[14.5px] leading-[1.6] text-paper/95">{m.summary}</p>
                </article>

                {/* handwritten margin note near the line */}
                <span aria-hidden
                  className="absolute max-w-[190px] whitespace-nowrap font-hand text-[21px] font-medium leading-none text-paper/95"
                  style={{
                    left: nx(i) + 34, top: above ? ny(i) + 22 : ny(i) - 58,
                    transform: `rotate(${i % 2 ? 3.5 : -4}deg)`, transformOrigin: 'left center',
                    opacity: on ? 0.98 : 0.5, transition: 'opacity .5s',
                    textShadow: '0 1px 2px rgba(90,8,0,.35)',
                  }}>
                  {m.note}
                  <svg viewBox="0 0 60 26" className="absolute -left-8 top-0 h-6 w-8 -scale-x-100" fill="none" aria-hidden>
                    <path d="M56 4 C 34 2, 16 8, 4 20 M4 20 l9 -2 M4 20 l2 -9" stroke="#f6f1e7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity={0.75} />
                  </svg>
                </span>
              </div>
            )
          })}
        </motion.div>

        {/* bottom ruler */}
        <div className="absolute inset-x-0 bottom-0 z-30 flex items-center justify-between gap-3 px-4 pb-4 pt-2 sm:px-8">
          <span className="hidden shrink-0 whitespace-nowrap font-mono text-[11px] uppercase tracking-[.12em] text-paper/90 2xl:block 2xl:w-[300px]">
            {profile.name} · The Journey So Far
          </span>
          <nav ref={navRef} aria-label="Milestones" className="no-scrollbar mx-auto flex max-w-full items-center gap-1.5 overflow-x-auto rounded-full border border-paper/40 bg-[#961a09]/80 p-1.5 backdrop-blur-sm">
            {milestones.map((m, i) => {
              const on = active === i
              return (
                <button key={m.id} onClick={() => goto(i)} aria-label={`Jump to milestone ${i + 1}: ${m.title}`} aria-current={on ? 'step' : undefined}
                  className={`shrink-0 rounded-full px-3 py-1.5 font-mono text-[11px] font-medium tracking-[.1em] transition-all duration-300 active:scale-95 ${on ? 'bg-ink text-paper shadow-[0_2px_0_rgba(0,0,0,.4)]' : 'border border-paper/60 text-paper hover:-translate-y-0.5 hover:bg-paper hover:text-ink'}`}>
                  {String(i + 1).padStart(2, '0')} · {m.era === 'Present' ? 'PRESENT' : m.era}
                </button>
              )
            })}
          </nav>
          <span className="hidden shrink-0 items-center justify-end gap-2 whitespace-nowrap font-mono text-[11px] uppercase tracking-[.16em] text-paper/90 xl:flex xl:w-[236px]">
            {active >= n - 1 ? 'that’s the story so far' : 'Scroll'} <span aria-hidden>→</span>
          </span>
        </div>
      </div>
    </section>
  )
}
