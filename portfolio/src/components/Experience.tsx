import { motion, useReducedMotion } from 'framer-motion'
import { education, experience, profile } from '../data/portfolioData'
import PaperCard from './Card'

/** Dedicated Experience section: internships + education + resume download. */
export default function Experience() {
  const reduced = !!useReducedMotion()

  return (
    <PaperCard id="experience" kicker="where I’ve worked" title="EXPERIENCE"
      aside={<>2 internships · 2025 — 2026<br /><span className="text-ink/35">plus the classroom behind them</span></>}>
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
        {/* internships */}
        <div className="space-y-4">
          {experience.map((job, i) => (
            <motion.article key={job.org}
              initial={reduced ? false : { opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.6, delay: i * 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="rounded-2xl border border-ink/10 bg-cream/85 p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-full bg-ink px-2.5 py-1 font-mono text-[9px] font-semibold uppercase tracking-[.14em] text-paper">
                  {String(i + 1).padStart(2, '0')} · {job.type}
                </span>
                <span className="font-mono text-[9.5px] uppercase tracking-[.16em] text-ink/50">{job.period}</span>
              </div>
              <h3 className="mt-3 text-[clamp(21px,2.1vw,27px)] font-extrabold leading-tight tracking-[-.03em]">{job.role}</h3>
              <p className="mt-0.5 text-[14px] font-semibold text-signal">{job.org}</p>
              <p className="mt-2.5 text-[14px] leading-relaxed text-ink/70">{job.summary}</p>
              <ul className="mt-3 space-y-1.5">
                {job.points.map(pt => (
                  <li key={pt} className="flex gap-2.5 text-[13.5px] leading-relaxed text-ink/75">
                    <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-signal" aria-hidden />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-dashed border-ink/15 pt-3.5">
                <ul className="flex flex-wrap gap-1.5">
                  {job.stack.map(s => (
                    <li key={s} className="rounded-full border border-ink/12 bg-white/80 px-2.5 py-1 font-mono text-[9px] font-medium uppercase leading-none tracking-[.08em] text-ink/65">
                      {s}
                    </li>
                  ))}
                </ul>
                {job.link && (
                  <a href={job.link.href} target="_blank" rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-mono text-[9.5px] font-semibold uppercase tracking-[.12em] text-signal underline decoration-signal/35 underline-offset-4 transition hover:decoration-signal">
                    {job.link.label} <span aria-hidden>↗</span>
                  </a>
                )}
              </div>
            </motion.article>
          ))}
        </div>

        {/* education + resume */}
        <div className="flex flex-col gap-4">
          <motion.div
            initial={reduced ? false : { opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.6, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="rounded-2xl border border-ink/10 bg-cream/85 p-5 sm:p-6">
            <p className="font-mono text-[9.5px] font-semibold uppercase tracking-[.2em] text-ink/45">Education</p>
            <div className="mt-4 space-y-4">
              {education.map(e => (
                <div key={e.degree} className="border-l-2 border-signal pl-3.5">
                  <p className="font-mono text-[9px] uppercase tracking-[.16em] text-ink/45">{e.period}</p>
                  <h3 className="mt-1 text-[15px] font-bold leading-snug tracking-[-.01em]">{e.degree}</h3>
                  <p className="mt-0.5 text-[13px] leading-snug text-ink/60">{e.school}</p>
                  <p className="mt-1.5 inline-block rounded-full bg-signal/10 px-2.5 py-1 font-mono text-[10px] font-semibold leading-none text-signal">{e.detail}</p>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={reduced ? false : { opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.6, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="relative flex flex-1 flex-col overflow-hidden rounded-2xl bg-ink p-5 text-paper sm:p-6">
            <span aria-hidden className="pointer-events-none absolute -right-8 -top-10 h-36 w-36 rounded-full opacity-60"
              style={{ backgroundImage: 'radial-gradient(circle, rgba(232,52,28,.75) 0 28%, transparent 31%)', backgroundSize: '9px 9px' }} />
            <p className="relative font-hand text-[26px] font-semibold leading-none text-signal">on paper, please</p>
            <h3 className="relative mt-2 text-[21px] font-extrabold leading-tight tracking-[-.02em]">The one-page version of everything above.</h3>
            <p className="relative mt-2 max-w-[34ch] text-[13px] leading-relaxed text-paper/65">
              Internships, projects, skills and certifications — formatted for recruiters.
            </p>
            <div className="relative mt-4 flex flex-wrap gap-2">
              <a href={profile.resume} download={profile.resumeFileName}
                className="inline-flex items-center gap-2 rounded-full bg-paper px-4 py-2.5 font-mono text-[10px] font-semibold uppercase tracking-[.14em] text-ink transition hover:-translate-y-0.5 hover:bg-signal hover:text-paper">
                Download PDF <span aria-hidden>↓</span>
              </a>
              <a href={profile.resume} target="_blank" rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-paper/30 px-4 py-2.5 font-mono text-[10px] font-semibold uppercase tracking-[.14em] text-paper transition hover:-translate-y-0.5 hover:bg-paper hover:text-ink">
                View <span aria-hidden>↗</span>
              </a>
            </div>
          </motion.div>
        </div>
      </div>
    </PaperCard>
  )
}
