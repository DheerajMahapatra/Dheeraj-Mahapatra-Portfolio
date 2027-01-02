import { useRef, type PointerEvent } from 'react'
import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion'
import { certifications, type Certification } from '../data/portfolioData'
import PaperCard from './Card'

const EASE = [0.16, 1, 0.3, 1] as const

/* short issuer mark for the badge seal (IBM, NPT, NASSCOM → NAS, NCC …) */
const issuerMark = (issuer: string) => {
  const words = issuer.split(/\s+/).filter(w => /^[A-Za-z]/.test(w))
  if (!words.length) return '✦'
  return (words.length === 1 ? words[0].slice(0, 3) : words.slice(0, 3).map(w => w[0]).join('')).toUpperCase()
}

function Seal({ mark, className = '' }: { mark: string; className?: string }) {
  return (
    <span aria-hidden
      className={`relative grid h-11 w-11 shrink-0 place-items-center rounded-full border-2 border-dashed border-signal/50 bg-white font-mono text-[10px] font-bold tracking-[.02em] text-signal-deep shadow-[0_6px_12px_-8px_rgba(120,20,0,.55)] transition-colors duration-300 group-hover:border-signal group-hover:bg-signal-deep group-hover:text-paper ${className}`}>
      {mark}
      <span className="absolute -right-0.5 -top-0.5 text-[8px] leading-none text-signal transition-colors duration-300 group-hover:text-paper" aria-hidden>✦</span>
    </span>
  )
}

/* ── one certification card with a subtle pointer-driven 3D tilt ── */
function CertCard({ c, i, reduced }: { c: Certification; i: number; reduced: boolean }) {
  const rx = useMotionValue(0)
  const ry = useMotionValue(0)
  const rotateX = useSpring(rx, { stiffness: 240, damping: 24, mass: 0.5 })
  const rotateY = useSpring(ry, { stiffness: 240, damping: 24, mass: 0.5 })

  const onMove = (e: PointerEvent<HTMLElement>) => {
    if (reduced || e.pointerType === 'touch') return
    const r = e.currentTarget.getBoundingClientRect()
    const px = (e.clientX - r.left) / r.width - 0.5
    const py = (e.clientY - r.top) / r.height - 0.5
    ry.set(Math.max(-7, Math.min(7, px * 10)))
    rx.set(Math.max(-7, Math.min(7, -py * 10)))
  }
  const reset = () => { rx.set(0); ry.set(0) }

  return (
    <motion.article
      initial={reduced ? false : { opacity: 0, y: 22, scale: 0.97 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.6, delay: reduced ? 0 : (i % 3) * 0.07, ease: EASE }}
      whileHover={reduced ? undefined : { scale: 1.015 }}
      onPointerMove={onMove}
      onPointerLeave={reset}
      style={reduced ? undefined : { rotateX, rotateY, transformPerspective: 950 }}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-ink/12 bg-cream/90 p-5 shadow-[inset_0_1px_0_rgba(255,255,255,.6)] transition-[border-color,box-shadow] duration-300 hover:border-signal/40 hover:shadow-lift">
      {/* soft corner wash on hover */}
      <span aria-hidden className="pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full bg-signal/[.07] opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

      <div className="relative flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span style={{ transform: reduced ? undefined : 'translateZ(18px)' }}>
            <Seal mark={issuerMark(c.issuer)} />
          </span>
          <span className="inline-flex rounded-full border border-signal/30 bg-signal/[.07] px-2.5 py-1 font-mono text-[10px] font-semibold uppercase leading-none tracking-[.12em] text-signal-deep">
            {c.kind}
          </span>
        </div>
        <span className="font-mono text-[10.5px] font-medium tracking-[.12em] text-ink/50">{String(i + 2).padStart(2, '0')}</span>
      </div>

      <h3 className="relative mt-4 text-[16.5px] font-bold leading-snug tracking-[-.015em]">{c.title}</h3>
      <p className="relative mb-4 mt-2 text-[13.5px] leading-relaxed text-ink/80">{c.detail}</p>

      <div className="relative mt-auto flex items-center justify-between gap-2 border-t border-dashed border-ink/15 pt-3.5">
        <p className="font-mono text-[10.5px] font-semibold uppercase leading-snug tracking-[.12em] text-ink/70">{c.issuer}</p>
        <span aria-hidden className="text-[11px] leading-none text-signal">✦</span>
      </div>
    </motion.article>
  )
}

/** Dedicated Certifications & Achievements section. */
export default function Certifications() {
  const reduced = !!useReducedMotion()
  const gridRef = useRef<HTMLDivElement>(null)
  const featured = certifications.find(c => c.featured)
  const rest = certifications.filter(c => !c.featured)

  /* subtle parallax on the featured card's halftone accent */
  const { scrollYProgress } = useScroll({ target: gridRef, offset: ['start end', 'end start'] })
  const haloY = useTransform(scrollYProgress, [0, 1], [26, -26])

  return (
    <PaperCard id="certifications" kicker="proof of the practice" title="CERTIFICATIONS & AWARDS"
      aside={<>A national win, elite certifications<br /><span className="text-ink/60">plus NCC, SIH and NASSCOM gold</span></>}>
      <div ref={gridRef} className="grid gap-3.5 lg:grid-cols-3">
        {featured && (
          <motion.article
            initial={reduced ? false : { opacity: 0, y: 26, scale: 0.98 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.7, ease: EASE }}
            whileHover={reduced ? undefined : { y: -4, transition: { duration: 0.25, ease: 'easeOut' } }}
            className="group relative flex flex-col overflow-hidden rounded-2xl bg-ink p-5 text-paper shadow-[8px_8px_0_rgba(232,52,28,.9)] transition-shadow duration-300 hover:shadow-[10px_12px_0_rgba(232,52,28,.95)] sm:p-6 lg:row-span-3">
            <motion.span aria-hidden
              style={{
                y: reduced ? 0 : haloY,
                backgroundImage: 'radial-gradient(circle, rgba(232,52,28,.85) 0 28%, transparent 31%)',
                backgroundSize: '10px 10px',
              }}
              className="pointer-events-none absolute -bottom-16 -right-16 h-64 w-64 rounded-full opacity-70" />

            <div className="relative flex items-start justify-between gap-3">
              <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-signal-deep px-2.5 py-1 font-mono text-[10.5px] font-semibold uppercase tracking-[.14em] text-paper">
                <span aria-hidden>✦</span> {featured.kind}
              </span>
              <span aria-hidden className="grid h-11 w-11 shrink-0 place-items-center rounded-full border-2 border-dashed border-paper/45 text-paper/90 transition-transform duration-500 group-hover:rotate-12">
                <span className="font-mono text-[10px] font-bold tracking-[.02em]">{issuerMark(featured.issuer)}</span>
              </span>
            </div>

            <p className="relative mt-7 font-hand text-[30px] font-semibold leading-none text-signal">national level</p>
            <h3 className="relative mt-1.5 text-[clamp(28px,3.2vw,42px)] font-black leading-[.94] tracking-[-.045em]">
              {featured.title}
            </h3>
            <p className="relative mt-3 font-mono text-[11px] font-medium uppercase tracking-[.16em] text-paper/75">{featured.issuer}</p>
            <p className="relative mt-3 max-w-[34ch] text-[14.5px] leading-relaxed text-paper/85">{featured.detail}</p>
            <div className="relative mt-auto flex items-center gap-2 pt-8 font-mono text-[10.5px] uppercase tracking-[.16em] text-paper/65">
              <span className="h-2 w-2 rounded-full bg-signal" aria-hidden /> award shelf
            </div>
          </motion.article>
        )}

        {rest.map((c, i) => (
          <CertCard key={c.title} c={c} i={i} reduced={reduced} />
        ))}
      </div>
    </PaperCard>
  )
}
