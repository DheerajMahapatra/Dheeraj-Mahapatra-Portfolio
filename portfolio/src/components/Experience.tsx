import { useRef } from 'react'
import { motion, useReducedMotion, useScroll, useSpring, useTransform, type Variants } from 'framer-motion'
import { education, experience, profile } from '../data/portfolioData'
import PaperCard from './Card'

const EASE = [0.16, 1, 0.3, 1] as const

const stagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.08 } },
}

const rise: Variants = {
  hidden: { opacity: 0, y: 28, scale: 0.985 },
  show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.7, ease: EASE } },
}

const softRise: Variants = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: EASE } },
}

/* Each internship card fades up from below with a small scale settle; its
   company line, date pill and role then slide in one after another. */
const cardReveal: Variants = {
  hidden: { opacity: 0, y: 38, scale: 0.975 },
  show: (i: number) => ({
    opacity: 1, y: 0, scale: 1,
    transition: {
      duration: 0.72, ease: EASE,
      delay: i * 0.11,
      delayChildren: 0.14 + i * 0.1,
      staggerChildren: 0.085,
    },
  }),
}

const headerIn: Variants = {
  hidden: { opacity: 0, x: -16 },
  show: { opacity: 1, x: 0, transition: { duration: 0.55, ease: EASE } },
}

const dateIn: Variants = {
  hidden: { opacity: 0, x: 16, scale: 0.96 },
  show: { opacity: 1, x: 0, scale: 1, transition: { duration: 0.55, ease: EASE } },
}

const titleIn: Variants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.62, ease: EASE } },
}

/* Timeline marker halo: a quick soft ring burst that settles into a glow. */
const markerHalo: Variants = {
  hidden: { opacity: 0, scale: 0.45 },
  show: {
    opacity: [0, 0.68, 0.34],
    scale: [0.45, 1.85, 1.45],
    transition: { duration: 1.0, ease: 'easeOut' },
  },
}

const initials = (org: string) =>
  org.split(/\s+/).filter(w => /^[A-Za-z]/.test(w)).slice(0, 2).map(w => w[0].toUpperCase()).join('')

function CalendarIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-3 w-3 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <rect x="3.5" y="5" width="17" height="15.5" rx="3" />
      <path d="M3.5 10h17M8 3v4M16 3v4" />
    </svg>
  )
}

/** Dedicated Experience section: internships + education + resume download. */
export default function Experience() {
  const reduced = !!useReducedMotion()
  const listRef = useRef<HTMLDivElement>(null)
  const resumeRef = useRef<HTMLDivElement>(null)

  /* the vertical timeline rail draws itself as the list scrolls through view */
  const { scrollYProgress: lineProgress } = useScroll({
    target: listRef,
    offset: ['start 80%', 'end 58%'],
  })
  const lineScale = useSpring(lineProgress, { stiffness: 90, damping: 26, restDelta: 0.001 })

  /* subtle parallax on the résumé card's halftone accent */
  const { scrollYProgress: resumeProgress } = useScroll({
    target: resumeRef,
    offset: ['start end', 'end start'],
  })
  const haloY = useTransform(resumeProgress, [0, 1], [22, -22])

  return (
    <PaperCard id="experience" kicker="where I’ve worked" title="EXPERIENCE"
      aside={<>2 internships · 2025 — 2026<br /><span className="text-ink/60">plus the classroom behind them</span></>}>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
        {/* internships on an animated timeline rail */}
        <div ref={listRef} className="relative">
          <div aria-hidden className="pointer-events-none absolute bottom-5 left-[11px] top-5 w-[2px] rounded-full bg-ink/10">
            <motion.span
              className="absolute inset-0 origin-top rounded-full bg-gradient-to-b from-signal via-signal to-signal-deep"
              style={{ scaleY: reduced ? 1 : lineScale }} />
          </div>

          <div className="space-y-5 pl-9">
            {experience.map((job, i) => (
              <motion.article key={job.org}
                variants={cardReveal}
                custom={i}
                initial={reduced ? false : 'hidden'}
                whileInView={reduced ? undefined : 'show'}
                viewport={{ once: true, amount: 0.15 }}
                whileHover={reduced ? undefined : { y: -5, scale: 1.006, transition: { duration: 0.25, ease: 'easeOut' } }}
                className="group relative rounded-2xl border border-ink/12 bg-cream/90 p-5 shadow-[inset_0_1px_0_rgba(255,255,255,.6)] transition-[border-color,box-shadow] duration-300 hover:border-signal/30 hover:shadow-lift sm:p-6">
                {/* timeline node */}
                <span aria-hidden className="absolute -left-[35px] top-7 grid h-[22px] w-[22px] place-items-center">
                  {!reduced && (
                    <motion.span
                      variants={markerHalo}
                      className="pointer-events-none absolute inset-0 rounded-full bg-signal/30 shadow-[0_0_14px_5px_rgba(232,52,28,.45)]" />
                  )}
                  <span className="relative grid h-[22px] w-[22px] place-items-center rounded-full border-2 border-paper bg-signal shadow-[0_0_0_1px_rgba(20,20,20,.14)] transition-[transform,box-shadow] duration-300 group-hover:scale-110 group-hover:shadow-[0_0_0_1px_rgba(20,20,20,.14),0_0_0_5px_rgba(232,52,28,.16),0_0_14px_2px_rgba(232,52,28,.32)]">
                    <span className="h-2 w-2 rounded-full bg-paper" />
                  </span>
                </span>

                <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2.5">
                  <motion.div variants={headerIn} className="flex min-w-0 items-center gap-3">
                    <span aria-hidden
                      className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-ink font-mono text-[12.5px] font-bold tracking-[.04em] text-paper shadow-[3px_3px_0_rgba(232,52,28,.85)] transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-105">
                      {initials(job.org)}
                    </span>
                    <div className="min-w-0">
                      <p className="font-mono text-[11px] font-semibold uppercase tracking-[.14em] text-signal-deep">{job.org}</p>
                      <p className="mt-1 font-mono text-[10.5px] uppercase tracking-[.12em] text-ink/60">
                        {String(i + 1).padStart(2, '0')} · {job.type}
                      </p>
                    </div>
                  </motion.div>
                  <motion.span variants={dateIn} className="inline-flex items-center gap-1.5 rounded-full border border-ink/15 bg-white/85 px-2.5 py-1 font-mono text-[10.5px] font-medium uppercase tracking-[.08em] text-ink/70">
                    <CalendarIcon /> {job.period}
                  </motion.span>
                </div>

                <motion.h3 variants={titleIn} className="mt-4 text-[clamp(21px,2.1vw,27px)] font-extrabold leading-tight tracking-[-.03em]">{job.role}</motion.h3>
                <p className="mt-2 text-[14.5px] leading-relaxed text-ink/80">{job.summary}</p>

                <ul className="mt-3.5 space-y-2">
                  {job.points.map(pt => (
                    <li key={pt} className="flex gap-2.5 text-[14px] leading-relaxed text-ink/80">
                      <span className="mt-[8px] h-1.5 w-1.5 shrink-0 rounded-full bg-signal" aria-hidden />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-dashed border-ink/15 pt-4">
                  <ul className="flex flex-wrap gap-1.5">
                    {job.stack.map(s => (
                      <li key={s} className="rounded-full border border-ink/15 bg-white/85 px-2.5 py-1 font-mono text-[10.5px] font-medium uppercase leading-none tracking-[.06em] text-ink/75">
                        {s}
                      </li>
                    ))}
                  </ul>
                  {job.link && (
                    <a href={job.link.href} target="_blank" rel="noopener noreferrer"
                      className="group/link inline-flex items-center gap-1.5 font-mono text-[10.5px] font-semibold uppercase tracking-[.1em] text-signal-deep underline decoration-signal/40 underline-offset-4 transition hover:decoration-signal-deep">
                      {job.link.label}
                      <span aria-hidden className="transition-transform duration-300 group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5">↗</span>
                    </a>
                  )}
                </div>
              </motion.article>
            ))}
          </div>
        </div>

        {/* education + resume */}
        <motion.div
          variants={stagger}
          initial={reduced ? false : 'hidden'}
          whileInView={reduced ? undefined : 'show'}
          viewport={{ once: true, amount: 0.15 }}
          className="flex flex-col gap-5">
          <motion.div variants={rise}
            className="rounded-2xl border border-ink/12 bg-cream/90 p-5 shadow-[inset_0_1px_0_rgba(255,255,255,.6)] sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[.18em] text-ink/65">Education</p>
              <span className="h-2 w-2 rounded-full bg-signal" aria-hidden />
            </div>
            <div className="mt-4 space-y-5">
              {education.map(e => (
                <motion.div key={e.degree} variants={softRise} className="border-l-2 border-signal pl-4">
                  <p className="font-mono text-[11px] uppercase tracking-[.14em] text-ink/60">{e.period}</p>
                  <h3 className="mt-1.5 text-[16px] font-bold leading-snug tracking-[-.01em]">{e.degree}</h3>
                  <p className="mt-1 text-[13.5px] leading-snug text-ink/75">{e.school}</p>
                  <p className="mt-2 inline-block rounded-full bg-signal/10 px-2.5 py-1 font-mono text-[11px] font-semibold leading-none text-signal-deep">{e.detail}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>

          <motion.div ref={resumeRef} variants={rise}
            whileHover={reduced ? undefined : { y: -5, transition: { duration: 0.25, ease: 'easeOut' } }}
            className="relative flex flex-1 flex-col overflow-hidden rounded-2xl bg-ink p-5 text-paper shadow-[0_18px_36px_-24px_rgba(40,10,0,.7)] sm:p-6">
            <motion.span aria-hidden
              style={{
                y: reduced ? 0 : haloY,
                backgroundImage: 'radial-gradient(circle, rgba(232,52,28,.75) 0 28%, transparent 31%)',
                backgroundSize: '9px 9px',
              }}
              className="pointer-events-none absolute -right-8 -top-10 h-36 w-36 rounded-full opacity-60" />
            <p className="relative font-hand text-[26px] font-semibold leading-none text-signal">on paper, please</p>
            <h3 className="relative mt-2 text-[21px] font-extrabold leading-tight tracking-[-.02em]">The one-page version of everything above.</h3>
            <p className="relative mt-2 max-w-[34ch] text-[14px] leading-relaxed text-paper/80">
              Internships, projects, skills and certifications — formatted for recruiters.
            </p>
            <div className="relative mt-4 flex flex-wrap gap-2">
              <a href={profile.resume} download={profile.resumeFileName}
                className="inline-flex items-center gap-2 rounded-full bg-paper px-4 py-2.5 font-mono text-[11px] font-semibold uppercase tracking-[.12em] text-ink transition hover:-translate-y-0.5 hover:bg-signal hover:text-paper">
                Download PDF <span aria-hidden>↓</span>
              </a>
              <a href={profile.resume} target="_blank" rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-paper/40 px-4 py-2.5 font-mono text-[11px] font-semibold uppercase tracking-[.12em] text-paper transition hover:-translate-y-0.5 hover:bg-paper hover:text-ink">
                View <span aria-hidden>↗</span>
              </a>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </PaperCard>
  )
}
