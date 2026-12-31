import { motion, useReducedMotion } from 'framer-motion'
import { certifications } from '../data/portfolioData'
import PaperCard from './Card'

/** Dedicated Certifications & Achievements section. */
export default function Certifications() {
  const reduced = !!useReducedMotion()
  const featured = certifications.find(c => c.featured)
  const rest = certifications.filter(c => !c.featured)

  return (
    <PaperCard id="certifications" kicker="proof of the practice" title="CERTIFICATIONS & AWARDS"
      aside={<>A national win, elite certifications<br /><span className="text-ink/35">plus NCC, SIH and NASSCOM gold</span></>}>
      <div className="grid gap-3 lg:grid-cols-3">
        {featured && (
          <motion.article
            initial={reduced ? false : { opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="relative flex flex-col overflow-hidden rounded-2xl bg-ink p-5 text-paper shadow-[8px_8px_0_rgba(232,52,28,.9)] sm:p-6 lg:row-span-3">
            <span aria-hidden className="pointer-events-none absolute -bottom-16 -right-16 h-64 w-64 rounded-full opacity-70"
              style={{ backgroundImage: 'radial-gradient(circle, rgba(232,52,28,.85) 0 28%, transparent 31%)', backgroundSize: '10px 10px' }} />
            <span className="relative inline-flex w-fit items-center gap-1.5 rounded-full bg-signal px-2.5 py-1 font-mono text-[9px] font-semibold uppercase tracking-[.16em] text-paper">
              <span aria-hidden>✦</span> {featured.kind}
            </span>
            <p className="relative mt-7 font-hand text-[30px] font-semibold leading-none text-signal">national level</p>
            <h3 className="relative mt-1.5 text-[clamp(28px,3.2vw,42px)] font-black leading-[.94] tracking-[-.045em]">
              {featured.title}
            </h3>
            <p className="relative mt-2.5 font-mono text-[10px] uppercase tracking-[.18em] text-paper/60">{featured.issuer}</p>
            <p className="relative mt-3 max-w-[34ch] text-[13.5px] leading-relaxed text-paper/75">{featured.detail}</p>
            <div className="relative mt-auto flex items-center gap-2 pt-8 font-mono text-[9px] uppercase tracking-[.18em] text-paper/45">
              <span className="h-2 w-2 rounded-full bg-signal" aria-hidden /> award shelf
            </div>
          </motion.article>
        )}

        {rest.map((c, i) => (
          <motion.article key={c.title}
            initial={reduced ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.5, delay: (i % 2) * 0.06, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col rounded-2xl border border-ink/10 bg-cream/85 p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="rounded-full border border-signal/25 bg-signal/[.07] px-2.5 py-1 font-mono text-[8.5px] font-semibold uppercase leading-none tracking-[.15em] text-signal">
                {c.kind}
              </span>
              <span className="font-mono text-[9px] tracking-[.14em] text-ink/30">{String(i + 2).padStart(2, '0')}</span>
            </div>
            <h3 className="mt-3 text-[16px] font-bold leading-snug tracking-[-.015em]">{c.title}</h3>
            <p className="mt-1 font-mono text-[9.5px] uppercase tracking-[.16em] text-ink/50">{c.issuer}</p>
            <p className="mt-2.5 text-[13px] leading-relaxed text-ink/65">{c.detail}</p>
          </motion.article>
        ))}
      </div>
    </PaperCard>
  )
}
