import type { ReactNode } from 'react'
import { motion, useReducedMotion } from 'framer-motion'

/** Warm paper card that floats on the red canvas. */
export default function PaperCard({ id, kicker, title, aside, children, className = '' }:
  { id?: string; kicker: string; title: string; aside?: ReactNode; children: ReactNode; className?: string }) {
  const reduced = !!useReducedMotion()
  return (
    <section id={id} className="relative px-3 py-7 sm:px-7 sm:py-10">
      <motion.div
        initial={reduced ? false : { opacity: 0, y: 56, scale: 0.975 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true, amount: 0.12 }}
        transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
        className={`paper-surface relative mx-auto max-w-[1180px] rounded-[26px] p-4 text-ink shadow-card ring-1 ring-black/5 sm:rounded-[38px] sm:p-9 ${className}`}>
        <div className="mb-5 flex flex-wrap items-start justify-between gap-x-8 gap-y-2 sm:mb-6">
          <div className="min-w-0">
            <p className="font-hand text-[26px] font-semibold leading-none text-signal sm:text-[31px]">{kicker}</p>
            <h2 className="ht ht-ink mt-2.5 text-[clamp(34px,5vw,70px)]">{title}</h2>
          </div>
          {aside && (
            <div className="pt-1 font-mono text-[11px] uppercase leading-relaxed tracking-[.14em] text-ink/65 sm:ml-auto sm:max-w-[270px] sm:pt-3 sm:text-right sm:text-[11.5px]">
              {aside}
            </div>
          )}
        </div>
        {children}
      </motion.div>
    </section>
  )
}
