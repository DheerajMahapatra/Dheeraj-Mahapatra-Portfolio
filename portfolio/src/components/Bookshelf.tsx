import { useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { books, type Book } from '../data/portfolioData'
import PaperCard from './Card'

const textOn = (bk: Book) => (bk.light ? '#141414' : '#F8F3E9')

export default function Bookshelf() {
  const reduced = !!useReducedMotion()
  const [sel, setSel] = useState<number | null>(null)
  const [hov, setHov] = useState<number | null>(null)
  const shown = hov ?? sel
  const cur = shown !== null ? books[shown] : null

  const toggle = (i: number) => setSel(s => (s === i ? null : i))

  return (
    <PaperCard id="reading" kicker="books that shaped how I think & build" title="THE READING QUEUE"
      aside={<>Hover or tap any spine to flip cover<br /><span className="text-ink/35">{books.length} books on the shelf</span></>}>
      {/* shelf */}
      <div className="no-scrollbar -mx-1 overflow-x-auto px-1 pb-3 pt-1">
        <motion.div
          initial={reduced ? false : { opacity: 0, y: 46, rotate: -1.1 }}
          whileInView={{ opacity: 1, y: 0, rotate: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="relative mx-auto w-max min-w-full origin-bottom px-2 sm:px-4">
          <div className="flex items-end justify-center gap-[3px] pt-10" onMouseLeave={() => setHov(null)}>
            {books.map((bk, i) => {
              const open = shown === i
              const pressed = sel === i
              const hovered = hov === i && !open
              return (
                <button key={bk.title} type="button"
                  onMouseEnter={() => setHov(i)} onMouseLeave={() => setHov(null)}
                  onFocus={() => setHov(i)} onBlur={() => setHov(h => (h === i ? null : h))}
                  onClick={() => toggle(i)} aria-pressed={pressed}
                  aria-label={`${bk.title} by ${bk.author}. ${open ? 'Cover shown' : 'Show cover'}. Category: ${bk.category}`}
                  className={`relative shrink-0 origin-bottom rounded-t-[3px] rounded-b-[2px] text-left outline-offset-4 ${reduced ? '' : 'transition-[width,height,transform,box-shadow] duration-300 ease-[cubic-bezier(.2,.8,.2,1)]'}`}
                  style={{
                    width: open ? 142 : bk.w, height: open ? 242 : bk.h,
                    transform: `translateY(${open ? -12 : hovered ? -5 : 0}px) rotate(${open ? 0 : hovered ? (i % 2 ? 1.4 : -1.4) : 0}deg)`,
                    zIndex: open ? 20 : hovered ? 10 : 1,
                    color: textOn(bk),
                    background: open ? '#fbf8f1' : `linear-gradient(90deg, rgba(255,255,255,.22) 0%, rgba(255,255,255,0) 18%, rgba(0,0,0,.08) 72%, rgba(0,0,0,.28) 100%), ${bk.color}`,
                    boxShadow: open ? '8px 12px 0 rgba(40,15,0,.18), 0 22px 28px -10px rgba(40,15,0,.45)'
                      : hovered ? 'inset 0 1px 0 rgba(255,255,255,.3), 5px 8px 0 rgba(40,15,0,.22), 0 14px 18px -8px rgba(40,15,0,.45)'
                        : 'inset 0 1px 0 rgba(255,255,255,.25), 2px 2px 0 rgba(40,15,0,.22)',
                  }}>
                  {open ? (
                    /* ── flipped: white front cover ── */
                    <span className="flex h-full w-full flex-col overflow-hidden rounded-r-[4px] rounded-l-[2px]"
                      style={{ boxShadow: `inset 9px 0 0 ${bk.color}, inset 11px 0 0 rgba(0,0,0,.18), inset 0 0 0 1px rgba(20,20,20,.75)` }}>
                      <span className="flex flex-1 flex-col pl-5 pr-3 pt-4">
                        <span className="font-mono text-[8px] font-semibold uppercase tracking-[.18em] text-signal">{bk.category}</span>
                        <span className="mt-2 font-serif text-[21px] leading-[1.04] text-ink">{bk.title}</span>
                        <span className="mt-auto pb-1 text-[11px] font-medium leading-snug text-ink/60">{bk.author}</span>
                      </span>
                      <span className="flex items-center justify-between border-t border-ink/15 py-2 pl-5 pr-3">
                        <span className="font-mono text-[7.5px] uppercase tracking-[.16em] text-ink/45">Reading queue</span>
                        <span className="grid h-5 w-5 place-items-center rounded-full font-mono text-[8px] font-bold text-paper" style={{ background: '#E8341C' }}>✦</span>
                      </span>
                    </span>
                  ) : (
                    /* ── closed: spine ── */
                    <span className="flex h-full w-full flex-col items-center overflow-hidden rounded-t-[3px] pb-2 pt-2">
                      <span className="grid h-[19px] w-[19px] shrink-0 place-items-center rounded-full font-mono text-[7.5px] font-bold"
                        style={{ background: bk.light ? '#141414' : '#F8F3E9', color: bk.light ? '#F8F3E9' : '#141414' }}>
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <span className="mt-2 flex min-h-0 flex-1 items-center justify-center overflow-hidden">
                        <span className="whitespace-nowrap font-serif font-medium leading-none tracking-[.01em]"
                          style={{
                            writingMode: 'vertical-rl',
                            fontSize: Math.max(8.5, Math.min(13.5, (bk.h - 76) / (bk.title.length * 0.52))).toFixed(1) + 'px',
                          }}>
                          {bk.title}
                        </span>
                      </span>
                      <span className="mt-1.5 block max-h-[54px] overflow-hidden whitespace-nowrap font-mono text-[6.5px] uppercase tracking-[.08em] opacity-70"
                        style={{ writingMode: 'vertical-rl' }}>
                        {bk.author}
                      </span>
                    </span>
                  )}
                </button>
              )
            })}
          </div>

          {/* wooden shelf */}
          <div className="relative -mt-[3px] h-[15px] rounded-[4px] shadow-[0_12px_18px_-6px_rgba(50,25,0,.5)]"
            style={{ background: 'linear-gradient(180deg, #e0bf93 0%, #c99d69 30%, #a5774a 70%, #7b5532 100%)' }}>
            <span className="absolute inset-x-0 top-0 h-[2px] rounded-t bg-white/35" />
            <span className="absolute inset-x-0 bottom-0 h-[3px] rounded-b bg-black/25" />
          </div>
          <div className="mx-3 h-[7px] rounded-b-[50%] bg-[#8a6238]/50 blur-[5px]" />
        </motion.div>
      </div>

      {/* caption */}
      <div className="mt-5 flex min-h-[44px] items-center border-t border-dashed border-ink/20 pt-4" aria-live="polite">
        <motion.div key={shown ?? 'idle'}
          initial={reduced ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.26, ease: 'easeOut' }}
          className="flex flex-wrap items-center gap-x-3 gap-y-2">
          {cur ? (
            <>
              <span className="rounded-md bg-ink px-2 py-0.5 font-mono text-[11px] font-semibold text-paper">{String((shown ?? 0) + 1).padStart(2, '0')}</span>
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[.18em] text-signal">{cur.category}</span>
              <span className="text-[15px] font-bold tracking-[-.01em] text-ink sm:text-[17px]">{cur.title}</span>
              <span className="text-[14px] text-ink/55 sm:text-[15px]">— {cur.author}</span>
            </>
          ) : (
            <>
              <span className="rounded-md bg-ink/85 px-2 py-0.5 font-mono text-[11px] font-semibold text-paper">—</span>
              <span className="font-mono text-[10px] uppercase tracking-[.18em] text-ink/50">Reading queue</span>
              <span className="font-hand text-[23px] leading-none text-ink/60">Pick a spine and flip its cover…</span>
            </>
          )}
        </motion.div>
      </div>
    </PaperCard>
  )
}
