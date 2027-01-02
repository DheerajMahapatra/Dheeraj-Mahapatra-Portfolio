import { useCallback, useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { spreads } from '../data/portfolioData'
import { LeftPage, RightPage } from './SpreadPages'

const TOTAL = spreads.length
const TURN_MS = 840

interface Turn { from: number; to: number; dir: 1 | -1 }

export default function Flipbook() {
  const reduced = !!useReducedMotion()
  const [cur, setCur] = useState(0)
  const [turn, setTurn] = useState<Turn | null>(null)
  const [fade, setFade] = useState(false)
  const timer = useRef<number | null>(null)
  const busy = useRef(false)

  const clear = () => { if (timer.current) { window.clearTimeout(timer.current); timer.current = null } }

  const go = useCallback((dir: 1 | -1) => {
    if (busy.current) return
    const to = cur + dir
    if (to < 0 || to >= TOTAL) return
    if (reduced) {
      setFade(true)
      window.setTimeout(() => { setCur(to); setFade(false) }, 180)
      return
    }
    busy.current = true
    setTurn({ from: cur, to, dir })
    timer.current = window.setTimeout(() => {
      setCur(to)
      setTurn(null)
      busy.current = false
      timer.current = null
    }, TURN_MS)
  }, [cur, reduced])

  const jump = useCallback((i: number) => {
    if (busy.current || i === cur) return
    if (reduced) { setCur(i); return }
    // turn one page at a time toward the target (keeps the 3D turn honest)
    const dir: 1 | -1 = i > cur ? 1 : -1
    busy.current = true
    const step = (from: number) => {
      const to = from + dir
      setTurn({ from, to, dir })
      timer.current = window.setTimeout(() => {
        if (to === i) {
          setCur(to); setTurn(null); busy.current = false; timer.current = null
        } else {
          setCur(to); setTurn(null); timer.current = window.setTimeout(() => step(to), 60)
        }
      }, TURN_MS)
    }
    step(cur)
  }, [cur, reduced])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = document.getElementById('journal')
      if (!el) return
      const r = el.getBoundingClientRect()
      if (r.bottom < 0 || r.top > window.innerHeight) return
      const t = e.target as HTMLElement | null
      if (t && ['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName)) return
      if (e.key === 'ArrowRight') { e.preventDefault(); go(1) }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1) }
    }
    window.addEventListener('keydown', onKey)
    return () => { window.removeEventListener('keydown', onKey) }
  }, [go])

  useEffect(() => () => clear(), [])

  /* what is drawn under the turning sheet / statically */
  const baseLeft = turn ? (turn.dir === 1 ? spreads[turn.from] : spreads[turn.to]) : spreads[cur]
  const baseRight = turn ? (turn.dir === 1 ? spreads[turn.to] : spreads[turn.from]) : spreads[cur]

  /* the physical sheet: front = right page of the lower spread, back = left page of the upper spread */
  const sheetFront = turn ? (turn.dir === 1 ? spreads[turn.from] : spreads[turn.to]) : null
  const sheetBack = turn ? (turn.dir === 1 ? spreads[turn.to] : spreads[turn.from]) : null

  const activeIdx = turn ? turn.to : cur

  return (
    <section id="journal" className="relative px-3 py-12 sm:px-7 sm:py-20">
      {/* heading */}
      <div className="relative mx-auto mb-7 max-w-[1180px] text-center sm:mb-10">
        <motion.p
          initial={reduced ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          className="font-hand text-[26px] font-semibold leading-none text-paper/90 sm:text-[32px]">a photo journal, bound by hand</motion.p>
        <motion.h2
          initial={reduced ? false : { opacity: 0, y: 30, scale: 0.96 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.85, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          className="ht ht-paper mx-auto mt-3 max-w-full text-[clamp(25px,5.4vw,82px)]" style={{ lineHeight: 1.02 }}>
          TEN CHAPTERS.<br className="sm:hidden" /> <span className="sm:whitespace-nowrap">ONE CONTINUOUS STORY.</span>
        </motion.h2>
      </div>

      {/* book */}
      <motion.div
        initial={reduced ? false : { opacity: 0, y: 64, scale: 0.955 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.95, ease: [0.16, 1, 0.3, 1] }}
        className="relative mx-auto max-w-[1100px]" style={{ perspective: '2400px' }}>
        {/* soft shadow under the book */}
        <div className="pointer-events-none absolute -bottom-5 left-[4%] right-[4%] h-10 rounded-[50%] bg-[#4a0a00]/45 blur-xl" aria-hidden />

        <div className={`relative mx-auto w-full transition-[opacity,transform] duration-200 ${fade ? 'scale-[.985] opacity-0' : 'opacity-100'}`}>
          {/* hard cover peeking around the pages */}
          <div className="absolute -bottom-[9px] -left-[10px] -right-[10px] -top-[9px] rounded-[10px] bg-gradient-to-br from-[#d8d4cc] via-[#a9a59d] to-[#6e6b65] shadow-[0_18px_34px_-14px_rgba(30,5,0,.65)] ring-1 ring-black/50 sm:-bottom-[12px] sm:-left-[14px] sm:-right-[14px] sm:-top-[12px] sm:rounded-[14px]">
            <div className="absolute inset-y-2 left-0 w-[7px] rounded-l-[10px] bg-gradient-to-b from-white/40 via-transparent to-black/30" />
            <div className="absolute inset-y-2 right-0 w-[7px] rounded-r-[10px] bg-gradient-to-b from-white/30 via-transparent to-black/40" />
          </div>

          {/* page stack edges (right + bottom) */}
          <div className="absolute -bottom-[5px] left-[2px] right-[5px] h-[6px] rounded-b-[3px] bg-[repeating-linear-gradient(90deg,#efe9db_0_2px,#c9c2b2_2px_3px)] shadow-sm sm:h-[8px]" aria-hidden />
          <div className="absolute bottom-[2px] -right-[6px] top-[2px] hidden w-[7px] rounded-r-[3px] bg-[repeating-linear-gradient(180deg,#f4eee1_0_2px,#cfc7b6_2px_3px)] shadow-[2px_0_0_rgba(0,0,0,.25)] sm:block" aria-hidden />

          {/* the open spread */}
          <div className={`relative aspect-square w-full overflow-hidden rounded-[3px] bg-[#f7f2e7] shadow-[0_10px_30px_-12px_rgba(40,10,0,.55)] ring-1 ring-black/60 sm:aspect-[16/10] ${reduced ? '' : '[transform-style:preserve-3d]'}`}>
            {/* base left */}
            <div className="absolute bottom-0 left-0 top-0 w-1/2 overflow-hidden">
              <div className="h-full w-full [container-type:inline-size]"><LeftPage s={baseLeft} /></div>
            </div>
            {/* base right */}
            <div className="absolute bottom-0 right-0 top-0 w-1/2 overflow-hidden">
              <div className="h-full w-full [container-type:inline-size]"><RightPage s={baseRight} total={TOTAL} /></div>
            </div>

            {/* turning sheet */}
            {turn && sheetFront && sheetBack && (
              <div key={`${turn.from}-${turn.to}`}
                className={`flip-sheet absolute bottom-0 left-1/2 top-0 z-30 w-1/2 ${turn.dir === 1 ? 'fwd' : 'bwd'}`}>
                <div className="flip-face absolute inset-0 overflow-hidden" style={{ boxShadow: 'inset -14px 0 24px -14px rgba(40,20,0,.55)' }}>
                  <div className="h-full w-full [container-type:inline-size]"><RightPage s={sheetFront} total={TOTAL} /></div>
                  <span className="flip-shade pointer-events-none absolute inset-0 bg-gradient-to-r from-black/55 via-black/20 to-black/5" />
                </div>
                <div className="flip-face flip-back absolute inset-0 overflow-hidden" style={{ boxShadow: 'inset 14px 0 24px -14px rgba(40,20,0,.55)' }}>
                  <div className="h-full w-full [container-type:inline-size]"><LeftPage s={sheetBack} /></div>
                  <span className="flip-shade pointer-events-none absolute inset-0 bg-gradient-to-l from-black/55 via-black/20 to-black/5" />
                </div>
              </div>
            )}

            {/* centre gutter shadow */}
            <div className="pointer-events-none absolute inset-y-0 left-1/2 z-20 w-[46px] -translate-x-1/2 bg-[linear-gradient(90deg,transparent,rgba(50,25,5,.10)_28%,rgba(40,20,0,.30)_50%,rgba(50,25,5,.10)_72%,transparent)] sm:w-[64px]" aria-hidden />
            <div className="pointer-events-none absolute inset-y-0 left-1/2 z-20 w-px -translate-x-1/2 bg-black/40" aria-hidden />

            {/* red ribbon bookmark */}
            <div className={`pointer-events-none absolute left-1/2 top-0 z-40 -ml-[7px] h-[38%] w-[14px] drop-shadow-[2px_3px_2px_rgba(0,0,0,.35)] sm:-ml-[9px] sm:w-[18px] ${reduced ? '' : 'ribbon-sway'}`}
              style={{ clipPath: 'polygon(0 0, 100% 0, 100% 100%, 50% 86%, 0 100%)', background: 'linear-gradient(90deg,#ff5a3c 0%,#E8341C 45%,#b3200d 100%)' }} aria-hidden>
              <span className="absolute inset-y-0 left-[3px] w-[2px] bg-white/25" />
            </div>

            {/* click zones */}
            <button type="button" onClick={() => go(-1)} disabled={activeIdx === 0 || !!turn} aria-label="Previous chapter"
              className="absolute bottom-0 left-0 top-0 z-10 w-1/2 cursor-w-resize disabled:cursor-default" />
            <button type="button" onClick={() => go(1)} disabled={activeIdx === TOTAL - 1 || !!turn} aria-label="Next chapter"
              className="absolute bottom-0 right-0 top-0 z-10 w-1/2 cursor-e-resize disabled:cursor-default" />
          </div>
        </div>
      </motion.div>

      {/* controls */}
      <div className="relative mx-auto mt-8 flex max-w-[1100px] flex-col items-center gap-5 sm:mt-10">
        <div className="flex items-center gap-3">
          <button type="button" onClick={() => go(-1)} disabled={activeIdx === 0 || !!turn}
            className="group inline-flex items-center gap-2 rounded-full border-2 border-paper/80 px-5 py-2.5 font-mono text-[11px] font-semibold uppercase tracking-[.14em] text-paper transition hover:bg-paper hover:text-signal-deep disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-transparent disabled:hover:text-paper">
            <span className="text-[13px] leading-none transition group-hover:-translate-x-0.5">←</span> Prev
          </button>

          {/* dots */}
          <div className="hidden items-center gap-2 px-3 sm:flex" role="tablist" aria-label="Journal chapters">
            {spreads.map((s, i) => (
              <button key={s.n} type="button" role="tab" aria-selected={i === activeIdx} aria-label={`Go to chapter ${s.n}: ${s.title}`}
                onClick={() => jump(i)}
                className={`h-2.5 rounded-full transition-all duration-300 ${i === activeIdx ? 'w-7 bg-paper' : 'w-2.5 bg-paper/40 hover:bg-paper/75'}`} />
            ))}
          </div>

          <button type="button" onClick={() => go(1)} disabled={activeIdx === TOTAL - 1 || !!turn}
            className="group inline-flex items-center gap-2 rounded-full border-2 border-paper/80 px-5 py-2.5 font-mono text-[11px] font-semibold uppercase tracking-[.14em] text-paper transition hover:bg-paper hover:text-signal-deep disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-transparent disabled:hover:text-paper">
            Next <span className="text-[13px] leading-none transition group-hover:translate-x-0.5">→</span>
          </button>
        </div>

        <div className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[.16em] text-paper/85">
          <motion.span key={activeIdx}
            initial={reduced ? false : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, ease: 'easeOut' }}
            className="text-[13px] font-bold text-paper">{String(activeIdx + 1).padStart(2, '0')}</motion.span>
          <span className="h-px w-8 bg-paper/40" />
          <span>{String(TOTAL).padStart(2, '0')}</span>
          <span className="hidden text-paper/70 sm:inline">· click a page or use ← → keys</span>
        </div>
      </div>
    </section>
  )
}
