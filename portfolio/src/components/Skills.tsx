import { motion, useReducedMotion, type Variants } from 'framer-motion'
import { skills } from '../data/portfolioData'
import PaperCard from './Card'

const EASE = [0.16, 1, 0.3, 1] as const

/* Each skill group rises in from below, then its header, underline and chips
   settle one after another. The live signal motif in the dark card keeps the
   toolbox feeling active while idle. */
const cardReveal: Variants = {
  hidden: { opacity: 0, y: 32, scale: 0.968 },
  show: (i: number) => ({
    opacity: 1, y: 0, scale: 1,
    transition: {
      duration: 0.66, ease: EASE,
      delay: (i % 4) * 0.055,
      delayChildren: 0.14 + (i % 4) * 0.035,
      staggerChildren: 0.04,
    },
  }),
}

const headIn: Variants = {
  hidden: { opacity: 0, y: 12 },
  show: {
    opacity: 1, y: 0,
    transition: { duration: 0.46, ease: EASE, delayChildren: 0.02, staggerChildren: 0.055 },
  },
}

const titleIn: Variants = {
  hidden: { opacity: 0, x: -10 },
  show: { opacity: 1, x: 0, transition: { duration: 0.46, ease: EASE } },
}

const numIn: Variants = {
  hidden: { opacity: 0, x: 8, scale: 0.9 },
  show: { opacity: 1, x: 0, scale: 1, transition: { duration: 0.42, ease: EASE } },
}

const underlineIn: Variants = {
  hidden: { opacity: 0, scaleX: 0 },
  show: { opacity: 1, scaleX: 1, transition: { duration: 0.55, ease: EASE } },
}

const chipsIn: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.032 } },
}

const chipIn: Variants = {
  hidden: { opacity: 0, y: 7, scale: 0.9 },
  show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.34, ease: EASE } },
}

/** Dedicated Technical Skills section, grouped exactly as on the resume. */
export default function Skills() {
  const reduced = !!useReducedMotion()

  return (
    <PaperCard id="skills" kicker="the toolbox" title="TECHNICAL SKILLS"
      aside={<>8 groups · Python-first<br /><span className="text-ink/60">used across internships, projects &amp; certifications</span></>}>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {skills.map((group, i) => {
          const dark = i === 0
          return (
            <motion.article key={group.title}
              variants={reduced ? undefined : cardReveal}
              custom={i}
              initial={reduced ? false : 'hidden'}
              whileInView={reduced ? undefined : 'show'}
              viewport={{ once: true, amount: 0.2 }}
              whileHover={reduced ? undefined : { y: -4, scale: 1.007, transition: { duration: 0.24, ease: 'easeOut' } }}
              className={`group relative flex flex-col overflow-hidden rounded-2xl p-4 transition-[border-color,box-shadow] duration-300 ${
                dark
                  ? 'bg-ink text-paper shadow-[6px_6px_0_rgba(232,52,28,.9)] hover:shadow-[9px_9px_0_rgba(232,52,28,.92)]'
                  : 'border border-ink/10 bg-cream/85 text-ink hover:border-signal/35 hover:shadow-lift'
              }`}>
              <motion.div variants={reduced ? undefined : headIn} className="flex items-center justify-between gap-2">
                <motion.h3 variants={reduced ? undefined : titleIn} className="text-[16px] font-bold leading-tight tracking-[-.015em]">
                  {group.title}
                </motion.h3>
                <motion.span variants={reduced ? undefined : numIn}
                  className={`font-mono text-[10.5px] font-medium tracking-[.12em] transition-colors duration-300 ${
                    dark ? 'text-paper/65 group-hover:text-paper' : 'text-ink/50 group-hover:text-signal-deep'
                  }`}>
                  {String(i + 1).padStart(2, '0')}
                </motion.span>
              </motion.div>
              <motion.span variants={reduced ? undefined : underlineIn}
                className="mt-2 block h-[2px] w-8 origin-left rounded-full bg-signal transition-[width] duration-300 group-hover:w-12" aria-hidden />
              <motion.ul variants={reduced ? undefined : chipsIn} className="mt-3.5 flex flex-wrap gap-1.5">
                {group.items.map(item => (
                  <motion.li key={item}
                    variants={reduced ? undefined : chipIn}
                    whileHover={reduced ? undefined : { y: -1.5, scale: 1.03, transition: { duration: 0.18, ease: 'easeOut' } }}
                    className={`cursor-default rounded-full px-2.5 py-1.5 font-mono text-[10.5px] font-medium leading-none tracking-[.02em] transition-colors duration-200 ${
                      dark
                        ? 'border border-paper/25 bg-paper/[.08] text-paper/95 hover:border-paper/50 hover:bg-paper/15'
                        : 'border border-ink/15 bg-white/85 text-ink/80 hover:border-signal/45 hover:bg-white hover:text-ink'
                    }`}>
                    {item}
                  </motion.li>
                ))}
              </motion.ul>

              {/* live signal motif in the space below the Programming chips */}
              {dark && !reduced && (
                <div aria-hidden className="skills-live pointer-events-none absolute inset-x-2 bottom-2 hidden h-[92px] xl:block">
                  <span className="skills-live-grid" />
                  <span className="skills-live-orbit" />
                  <span className="skills-live-ring" />
                  <span className="skills-live-ring skills-live-ring-b" />
                  <span className="skills-live-core" />
                </div>
              )}
            </motion.article>
          )
        })}
      </div>
    </PaperCard>
  )
}
