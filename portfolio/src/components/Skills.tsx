import { motion, useReducedMotion } from 'framer-motion'
import { skills } from '../data/portfolioData'
import PaperCard from './Card'

/** Dedicated Technical Skills section, grouped exactly as on the resume. */
export default function Skills() {
  const reduced = !!useReducedMotion()

  return (
    <PaperCard id="skills" kicker="the toolbox" title="TECHNICAL SKILLS"
      aside={<>8 groups · Python-first<br /><span className="text-ink/35">used across internships, projects &amp; certifications</span></>}>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {skills.map((group, i) => {
          const dark = i === 0
          return (
            <motion.article key={group.title}
              initial={reduced ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5, delay: (i % 4) * 0.05, ease: [0.16, 1, 0.3, 1] }}
              className={`flex flex-col rounded-2xl p-4 ${
                dark
                  ? 'bg-ink text-paper shadow-[6px_6px_0_rgba(232,52,28,.9)]'
                  : 'border border-ink/10 bg-cream/85 text-ink'
              }`}>
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-[15.5px] font-bold leading-tight tracking-[-.015em]">{group.title}</h3>
                <span className={`font-mono text-[9px] tracking-[.14em] ${dark ? 'text-paper/45' : 'text-ink/30'}`}>
                  {String(i + 1).padStart(2, '0')}
                </span>
              </div>
              <span className="mt-2 block h-[2px] w-8 rounded-full bg-signal" aria-hidden />
              <ul className="mt-3.5 flex flex-wrap gap-1.5">
                {group.items.map(item => (
                  <li key={item}
                    className={`rounded-full px-2.5 py-1 font-mono text-[9.5px] font-medium leading-none tracking-[.04em] ${
                      dark
                        ? 'border border-paper/20 bg-paper/[.07] text-paper/90'
                        : 'border border-ink/12 bg-white/80 text-ink/75'
                    }`}>
                    {item}
                  </li>
                ))}
              </ul>
            </motion.article>
          )
        })}
      </div>
    </PaperCard>
  )
}
